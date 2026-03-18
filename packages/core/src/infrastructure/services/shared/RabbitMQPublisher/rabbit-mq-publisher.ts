import amqplib, { type ChannelModel, type Channel } from "amqplib";
import type { IRabbitMQPublisher, RabbitMQPublisherProps } from "../../..";

export class RabbitMQPublisher implements IRabbitMQPublisher {
  private readonly url: RabbitMQPublisherProps["url"];
  private readonly exchange: RabbitMQPublisherProps["exchange"];
  private readonly queue: RabbitMQPublisherProps["queue"];
  private model: ChannelModel | null = null;
  private channel: Channel | null = null;

  constructor(props: RabbitMQPublisherProps) {
    this.url = props.url;
    this.exchange = props.exchange;
    this.queue = props.queue;
  }

  async connect(): Promise<void> {
    this.model = await amqplib.connect(this.url);
    this.channel = await this.model.createChannel();
    await this.channel.assertExchange(this.exchange, "direct", { durable: true });
    await this.channel.assertQueue(this.queue, { durable: true });
    await this.channel.bindQueue(this.queue, this.exchange, this.queue);
  }

  async publish(event: Record<string, unknown>): Promise<void> {
    if (!this.channel) {
      throw new Error("RabbitMQ channel not initialized. Call connect() first.");
    }
    const content = Buffer.from(JSON.stringify(event));
    this.channel.publish(this.exchange, this.queue, content, { persistent: true });
  }

  async disconnect(): Promise<void> {
    await this.channel?.close();
    await this.model?.close();
  }
}
