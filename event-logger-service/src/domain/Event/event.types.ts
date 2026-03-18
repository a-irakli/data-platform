import type { ObjectId } from "mongodb";

export type HarvestOperationType = "fetch" | "save" | "store" | "search";

export interface EventLog {
  _id: ObjectId;
  eventType: HarvestOperationType;
  executionTimeMs: number;
  recordCount: number;
  metadata: Record<string, unknown>;
  receivedAt: Date;
  timestamp: Date;
}

export interface IncomingEvent {
  eventType: HarvestOperationType;
  executionTimeMs: number;
  recordCount: number;
  metadata: Record<string, unknown>;
  timestamp: string;
}
