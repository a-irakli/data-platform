import Redis from "ioredis";
import type { IRedisService, MetricPoint, RedisServiceProps } from "../../..";

export class RedisService implements IRedisService {
  private readonly redis: Redis;

  constructor(props: RedisServiceProps) {
    this.redis = new Redis({
      host: props.host,
      port: props.port,
      password: props.password,
      lazyConnect: true,
    });
  }

  async connect(): Promise<void> {
    await this.redis.connect();
  }

  async disconnect(): Promise<void> {
    await this.redis.quit();
  }

  getClient(): Redis {
    return this.redis;
  }

  async record(key: string, executionTimeMs: number): Promise<void> {
    await this.redis.call("TS.ADD", key, Date.now(), executionTimeMs);
  }

  async query(key: string, fromMs: number, toMs: number): Promise<MetricPoint[]> {
    const result = (await this.redis.call("TS.RANGE", key, fromMs, toMs)) as [number, string][];
    return result.map(([timestamp, value]) => ({
      timestamp,
      value: parseFloat(value),
    }));
  }

  async ensureKey(key: string, retentionMs: number): Promise<void> {
    try {
      await this.redis.call("TS.CREATE", key, "RETENTION", retentionMs, "DUPLICATE_POLICY", "LAST");
    } catch (err) {
      if (err instanceof Error && err.message.includes("already exists")) {
        return;
      }
      throw err;
    }
  }
}
