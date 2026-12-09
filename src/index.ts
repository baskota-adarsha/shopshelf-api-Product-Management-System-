import app from "./app";
import { sequelize } from "./config/database";
import { env } from "./config/env";
import { logger } from "./config/logger";
import { connectEvents } from "./services/events.service";
import { ensureSearchIndex } from "./services/search.service";

async function start(): Promise<void> {
  await sequelize.authenticate();
  logger.info("PostgreSQL connected");

  // Search and events are "nice to have": if they are down, the API still works
  try {
    await ensureSearchIndex();
    logger.info("Elasticsearch ready");
  } catch (err) {
    logger.warn("Elasticsearch not available, search is off", {
      error: String(err),
    });
  }

  try {
    await connectEvents();
    logger.info("RabbitMQ connected");
  } catch (err) {
    logger.warn("RabbitMQ not available, events are off", {
      error: String(err),
    });
  }

  app.listen(env.port, () => {
    logger.info(`ShopShelf API running on http://localhost:${env.port}`);
  });
}

start().catch((err) => {
  logger.error("Failed to start", { error: String(err) });
  process.exit(1);
});
