import type { Db } from "mongodb";

export async function ensureCollectionIndexes(db: Db): Promise<void> {
  const eventLogs = db.collection("event_logs");

  await Promise.all([
    eventLogs.createIndex({ eventType: 1 }),
    eventLogs.createIndex({ timestamp: -1 }),
    eventLogs.createIndex({ receivedAt: -1 }),
  ]);
}
