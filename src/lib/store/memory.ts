import type { StorePort } from "./types";

interface Entry {
  value: unknown;
  expires: number | null;
}

interface LockEntry {
  token: string;
  expires: number;
}

/**
 * Dev/CI fallback. Not shared across serverless instances — production uses
 * Redis. Selected automatically when Upstash env vars are absent, or when
 * FORCE_MEMORY_STORE=true.
 */
export class MemoryStore implements StorePort {
  private data = new Map<string, Entry>();
  private locks = new Map<string, LockEntry>();

  private sweep(now: number) {
    for (const [k, v] of this.data) {
      if (v.expires != null && v.expires <= now) this.data.delete(k);
    }
    for (const [k, v] of this.locks) {
      if (v.expires <= now) this.locks.delete(k);
    }
  }

  async get<T>(key: string): Promise<T | null> {
    const now = Date.now();
    this.sweep(now);
    const e = this.data.get(key);
    if (!e) return null;
    return e.value as T;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    this.data.set(key, {
      value,
      expires: ttlSeconds ? Date.now() + ttlSeconds * 1000 : null,
    });
  }

  async delete(key: string): Promise<void> {
    this.data.delete(key);
    this.locks.delete(key);
  }

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const now = Date.now();
    const e = this.data.get(key);
    const count = e && (e.expires == null || e.expires > now) ? Number(e.value) + 1 : 1;
    this.data.set(key, { value: count, expires: now + ttlSeconds * 1000 });
    return count;
  }

  async lock(key: string, ttlMs: number): Promise<string | null> {
    const now = Date.now();
    this.sweep(now);
    const existing = this.locks.get(key);
    if (existing && existing.expires > now) return null;
    const token = `${now}_${Math.random().toString(36).slice(2)}`;
    this.locks.set(key, { token, expires: now + ttlMs });
    return token;
  }

  async unlock(key: string, token: string): Promise<void> {
    const e = this.locks.get(key);
    if (e?.token === token) this.locks.delete(key);
  }

  async health(): Promise<boolean> {
    return true;
  }
}

let memorySingleton: MemoryStore | null = null;
export function getMemoryStore(): MemoryStore {
  if (memorySingleton) return memorySingleton;
  // Route handlers can be bundled separately in dev/serverless. Share one
  // instance across bundles via globalThis so local play works without Redis.
  const g = globalThis as typeof globalThis & { __lastAlibiMemory?: MemoryStore };
  if (!g.__lastAlibiMemory) g.__lastAlibiMemory = new MemoryStore();
  memorySingleton = g.__lastAlibiMemory;
  return memorySingleton;
}