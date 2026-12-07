import { logger as appLogger } from "./config/logger";
import amqp from "amqplib";
import { QUEUE } from "./services/events.service";
import { error } from "node:console";
const logger = appLogger.child({ service: "worker" });
const LOW_STOCK = 5;
async function main() {
  const connection = await amqp.connect("amqp://localhost");
  const channel = await connection.createChannel();

  await channel.assertQueue(QUEUE, { durable: true });

  await channel.prefetch(1);

  logger.info("Worker is waiting for product events");

  await channel.consume(QUEUE, (msg) => {
    if (!msg) return;

    try {
      const event = JSON.parse(msg.content.toString());
      logger.info(`event received : ${event.type} `, event.payload);
      if (
        event.type !== "product.deleted" &&
        event.payload.stock <= LOW_STOCK
      ) {
        logger.warn(
          `LOW STOCK ALERT :"${event.payload.name}" has only ${event.payload.stock} left`,
        );
      }
      channel.ack(msg);
    } catch (error) {
      logger.error("bad message, dropping it ", { error: String(error) });
      channel.nack(msg, false, false);
    }
  });
}
main().catch((err) => {
  logger.error("Worker failed to start", { error: String(err) });
  process.exit(1);
});
