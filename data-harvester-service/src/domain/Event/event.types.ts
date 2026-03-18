export type HarvestOperationType = "fetch" | "save" | "store" | "search";

export interface HarvestEvent {
  eventType: HarvestOperationType;
  executionTimeMs: number;
  recordCount: number;
  metadata: Record<string, unknown>;
  timestamp: Date;
}
