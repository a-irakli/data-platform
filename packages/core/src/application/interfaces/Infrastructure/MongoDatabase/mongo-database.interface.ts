import type { Db } from "mongodb";

export interface MongoDatabaseServiceProps {
  username: string;
  password: string;
  cluster: string;
  port: number;
  isLocal: boolean;
  dbName: string;
}

export interface IMongoDatabaseService {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  getDb(): Db;
}
