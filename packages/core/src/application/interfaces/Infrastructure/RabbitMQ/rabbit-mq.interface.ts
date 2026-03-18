import type { Logger } from "pino";

export type MessageHandler = (event: Record<string, unknown>, logger: Logger) => Promise<void>;

export interface RabbitMQPublisherProps {
  url: string;
  exchange: string;
  queue: string;
}

export interface RabbitMQSubscriberProps {
  url: string;
  exchange: string;
  queue: string;
  onMessage: MessageHandler;
  logger: Logger;
}

export interface IRabbitMQPublisher {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  publish(event: Record<string, unknown>): Promise<void>;
}

export interface IRabbitMQSubscriber {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  startListening(): Promise<void>;
}
