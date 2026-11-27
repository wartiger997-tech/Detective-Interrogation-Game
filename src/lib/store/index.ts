import type { GameState } from "@/lib/engine/types";
import { getMemoryStore } from "./memory";
import { RedisStore } from "./redis";
import {
  lockKey,
  SESSION_TTL_SECONDS,
  sessionKey,
  type StorePort,
} from "./types";

let storeSingleton: StorePort | null | undefined;

export function getStore(): StorePort {
  if (storeSingleton) return storeSingleton;
  const g = globalThis as typeof globalThis & { __lastAlibiStore?: StorePort };
  if (g.__lastAlibiStore) {
    storeSingleton = g.__lastAlibiStore;
    return storeSingleton;
  }
  const forceMemory = process.env.FORCE_MEMORY_STORE === "true";
  const hasRedis =
    !!process.env.UPSTASH_REDIS_REST_URL &&
    !!process.env.UPSTASH_REDIS_REST_TOKEN;

  if (forceMemory || !hasRedis) {
    storeSingleton = getMemoryStore();
  } else {
    storeSingleton = new RedisStore();
  }
  g.__lastAlibiStore = storeSingleton;
  return storeSingleton;
}

export async function saveSession(
  id: string,
  state: GameState,
): Promise<void> {
  await getStore().set(sessionKey(id), state, SESSION_TTL_SECONDS);
}

export async function loadSession(id: string): Promise<GameState | null> {
  const state = await getStore().get<GameState>(sessionKey(id));
  if (!state || state.version !== 1) return null;
  return state;
}

export async function deleteSession(id: string): Promise<void> {
  await getStore().delete(sessionKey(id));
}

/**
 * Read-modify-write with a short lock. Prevents two tabs from clobbering each
 * other. If the lock cannot be acquired we still proceed (last write wins) but
 * the caller can surface a 409 via the version check in the action route.
 */
export async function withSessionLock<T>(
  id: string,
  fn: () => Promise<T>,
): Promise<T> {
  const token = await getStore().lock(lockKey(id), 5_000);
  try {
    return await fn();
  } finally {
    if (token) await getStore().unlock(lockKey(id), token);
  }
}

export async function storeHealth(): Promise<boolean> {
  try {
    return await getStore().health();
  } catch {
    return false;
  }
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

export function isRedisConfigured(): boolean {
  return (
    !!process.env.UPSTASH_REDIS_REST_URL &&
    !!process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

export function storeMode(): "redis" | "memory" {
  return isRedisConfigured() && process.env.FORCE_MEMORY_STORE !== "true"
    ? "redis"
    : "memory";
}

export type { StorePort };