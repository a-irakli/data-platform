import type { Db } from "mongodb";

export async function ensureCollectionIndexes(db: Db): Promise<void> {
  const records = db.collection("records");

  await Promise.all([
    records.createIndex({ externalId: 1 }, { unique: true }),
    records.createIndex({ email: 1 }),
    records.createIndex({ nationality: 1 }),
    records.createIndex({ "location.country": 1 }),
    records.createIndex({ firstName: "text", lastName: "text", email: "text" }),
  ]);
}
