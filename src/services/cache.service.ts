import { logger } from "../config/logger";
import { redis } from "../config/redis";

export async function cacheGet(key: string) {
  try {
    const raw = await redis.get(key);
    if (raw === null) {
      logger.info("cache miss", { key });
      return null;
    }
    logger.info("cache hit", { key });

    return JSON.parse(raw);
  } catch (error) {
    logger.warn("cache get failed", { key, error: String(error) });
    return null;
  }
}

export async function cacheSet(
  key: string,
  value: unknown,
  ttlSeconds: number,
) {
  try {
    await redis.set(key, JSON.stringify(value), "EX", ttlSeconds);
  } catch (error) {
    logger.warn("cache set failed", {
      key,
      error: String(error),
    });
  }
}
export async function cacheDelete(...keys: string[]) {
  if (keys.length === 0) return;
  try {
    await redis.del(...keys);
  } catch (error) {
    logger.warn("cache delete failed", { keys, error: String(error) });
  }
}

export async function cacheDeleteByPrefix(prefix: string) {
  try {
    const keys: string[] = [];
    const stream = redis.scanStream({ match: ` ${prefix}* `, count: 100 });
    for await (const batch of stream) keys.push(...(batch as string[]));
    if (keys.length > 0) await redis.del(...keys);
  } catch (error) {
    logger.warn("cache delete by prefix failed", {
      prefix,
      error: String(error),
    });
  }
}
