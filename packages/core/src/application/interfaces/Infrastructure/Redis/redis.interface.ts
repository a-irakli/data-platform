import type Redis from "ioredis";

export interface RedisServiceProps {
  host: string;
  port: number;
  password?: string;
}

export interface MetricPoint {
  timestamp: number;
  value: number;
}

export interface IRedisService {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  getClient(): Redis;
  record(key: string, executionTimeMs: number): Promise<void>;
  query(key: string, fromMs: number, toMs: number): Promise<MetricPoint[]>;
  ensureKey(key: string, retentionMs: number): Promise<void>;
}
