import amqplib, { type ChannelModel, type Channel, type ConsumeMessage } from "amqplib";
import type { IRabbitMQSubscriber, RabbitMQSubscriberProps } from "../../..";

export class RabbitMQSubscriber implements IRabbitMQSubscriber {
  private readonly url: RabbitMQSubscriberProps["url"];
  private readonly exchange: RabbitMQSubscriberProps["exchange"];
  private readonly queue: RabbitMQSubscriberProps["queue"];
  private readonly onMessage: RabbitMQSubscriberProps["onMessage"];
  private readonly logger: RabbitMQSubscriberProps["logger"];
  private model: ChannelModel | null = null;
  private channel: Channel | null = null;

  constructor(props: RabbitMQSubscriberProps) {
    this.url = props.url;
    this.exchange = props.exchange;
    this.queue = props.queue;
    this.onMessage = props.onMessage;
    this.logger = props.logger.child({ component: "RabbitMQSubscriber" });
  }

  async connect(): Promise<void> {
    this.model = await amqplib.connect(this.url);
    this.channel = await this.model.createChannel();
    await this.channel.assertExchange(this.exchange, "direct", { durable: true });
    await this.channel.assertQueue(this.queue, { durable: true });
    await this.channel.bindQueue(this.queue, this.exchange, this.queue);
    this.channel.prefetch(1);
  }

  async startListening(): Promise<void> {
    if (!this.channel) {
      throw new Error("Channel not initialized. Call connect() first.");
    }

    this.logger.info({ queue: this.queue }, "Listening for messages");

    await this.channel.consume(this.queue, async (msg: ConsumeMessage | null) => {
      if (!msg) return;

      const messageLogger = this.logger.child({ deliveryTag: msg.fields.deliveryTag });

      try {
        const raw: Record<string, unknown> = JSON.parse(msg.content.toString());
        await this.onMessage(raw, messageLogger);
        this.channel?.ack(msg);
      } catch (err) {
        messageLogger.error({ err }, "Failed to process message");
        this.channel?.nack(msg, false, false);
      }
    });
  }

  async disconnect(): Promise<void> {
    await this.channel?.close();
    await this.model?.close();
  }
}
