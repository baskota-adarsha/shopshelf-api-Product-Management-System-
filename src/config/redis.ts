import Redis from "ioredis";
import { logger } from "./logger";
export const redis = new Redis("redis://localhost:6379", {
  maxRetriesPerRequest: 1,
  enableOfflineQueue: false,
});
let isDown = false;

redis.on("ready", () => {
  isDown = false;
  logger.info("Redis connected");
});
redis.on("error", (err) => {
  if (isDown) return;
  isDown = true;
  logger.warn("Redis error, cache is off until it comes back", {
    error: err.message,
  });
});
