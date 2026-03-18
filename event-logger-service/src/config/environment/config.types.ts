type MongoConfig = {
  username: string;
  password: string;
  cluster: string;
  port: number;
  isLocal: boolean;
  dbName: string;
};

type RedisConfig = {
  host: string;
  port: number;
  password: string | undefined;
};

type RabbitMQConfig = {
  url: string;
  exchange: string;
  queue: string;
};

type ServerConfig = {
  port: number;
  nodeEnv: string;
};

export type AppConfig = {
  server: ServerConfig;
  db: { mongo: MongoConfig };
  redis: RedisConfig;
  rabbitmq: RabbitMQConfig;
};
