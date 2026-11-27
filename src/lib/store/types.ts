export interface StorePort {
  get<T>(key: string): Promise<T | null>;
  set<T>(key: string, value: T, ttlSeconds?: number): Promise<void>;
  delete(key: string): Promise<void>;
  incr(key: string, ttlSeconds: number): Promise<number>;
  /** Returns a token if the lock was acquired, otherwise null. */
  lock(key: string, ttlMs: number): Promise<string | null>;
  unlock(key: string, token: string): Promise<void>;
  health(): Promise<boolean>;
}

export const SESSION_TTL_SECONDS = 60 * 60 * 24; // 24h

export function sessionKey(id: string): string {
  return `session:${id}`;
}

export function lockKey(id: string): string {
  return `session:${id}:lock`;
}

export function rateKey(parts: string[]): string {
  return `rate:${parts.join(":")}`;
}