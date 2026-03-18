import { HARVEST_OPERATION_TYPES } from "./constants";
import type { HarvestOperationType, IncomingEvent } from "../../domain";

export function isIncomingEvent(value: unknown): value is IncomingEvent {
  if (typeof value !== "object" || value === null) return false;
  const obj = value as Record<string, unknown>;
  return (
    isValidOperationType(obj["eventType"]) &&
    typeof obj["executionTimeMs"] === "number" &&
    typeof obj["recordCount"] === "number" &&
    typeof obj["metadata"] === "object" &&
    obj["metadata"] !== null &&
    typeof obj["timestamp"] === "string"
  );
}

function isValidOperationType(value: unknown): value is HarvestOperationType {
  return (
    typeof value === "string" && (HARVEST_OPERATION_TYPES as readonly string[]).includes(value)
  );
}
