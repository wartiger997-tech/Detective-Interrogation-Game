import { Redis } from "@upstash/redis";
import type { StorePort } from "./types";

/**
 * Upstash Redis over REST — the only persistence that works on Vercel's
 * serverless runtime (no local disk, no long-lived connections).
 */
export class RedisStore implements StorePort {
  private readonly redis: Redis;

  constructor() {
    this.redis = Redis.fromEnv();
  }

  async get<T>(key: string): Promise<T | null> {
    const value = await this.redis.get<T>(key);
    return value ?? null;
  }

  async set<T>(key: string, value: T, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.redis.set(key, value, { ex: ttlSeconds });
    } else {
      await this.redis.set(key, value);
    }
  }

  async delete(key: string): Promise<void> {
    await this.redis.del(key);
  }

  async incr(key: string, ttlSeconds: number): Promise<number> {
    const count = await this.redis.incr(key);
    if (count === 1) await this.redis.expire(key, ttlSeconds);
    return count;
  }

  async lock(key: string, ttlMs: number): Promise<string | null> {
    const token = `${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const res = await this.redis.set(key, token, { nx: true, px: ttlMs });
    return res ? token : null;
  }

  async unlock(key: string, token: string): Promise<void> {
    const current = await this.redis.get<string>(key);
    if (current === token) await this.redis.del(key);
  }

  async health(): Promise<boolean> {
    try {
      const res = await this.redis.ping();
      return res === "PONG";
    } catch {
      return false;
    }
  }
}