import amqp from "amqplib";
import { logger } from "../config/logger";
import { ProductData } from "../types/product";
export const QUEUE = "product_events";

let channel: amqp.Channel | null = null;

export async function connectEvents(): Promise<void> {
  const connection = await amqp.connect("amqp://localhost");
  connection.on("error", (err) => {
    logger.warn("RabbitMQ error", { error: String(err) });
  });

  connection.on("close", () => {
    channel = null;
    logger.warn("RabbitMQ connections are closed, events are off");
  });

  channel = await connection.createChannel();
  await channel.assertQueue(QUEUE, { durable: true });
}

export function publishEvent(type: any, product: ProductData) {
  if (!channel) {
    logger.warn("event skipped, RabbitMQ is not connected ", { type });
    return;
  }

  const event = {
    type,
    payload: { id: product.id, name: product.name, stock: product.stock },
    at: new Date().toISOString(),
  };

  channel.sendToQueue(QUEUE, Buffer.from(JSON.stringify(event)), {
    persistent: true,
  });
}
