import { MongoClient, type Db } from "mongodb";
import type { IMongoDatabaseService, MongoDatabaseServiceProps } from "../../..";

export class MongoDatabaseService implements IMongoDatabaseService {
  private readonly client: MongoClient;
  private readonly dbName: MongoDatabaseServiceProps["dbName"];
  private database: Db | null = null;

  constructor(props: MongoDatabaseServiceProps) {
    this.client = new MongoClient(this._buildUri(props));
    this.dbName = props.dbName;
  }

  getDb(): Db {
    if (!this.database) {
      throw new Error("Database not connected. Call connect() first.");
    }
    return this.database;
  }

  async connect(): Promise<void> {
    await this.client.connect();
    this.database = this.client.db(this.dbName);
  }

  async disconnect(): Promise<void> {
    await this.client.close();
  }

  private _buildUri(props: MongoDatabaseServiceProps): string {
    if (props.isLocal) {
      if (props.username && props.password) {
        return `mongodb://${props.username}:${props.password}@${props.cluster}:${props.port}`;
      }
      return `mongodb://${props.cluster}:${props.port}`;
    }
    return `mongodb+srv://${props.username}:${props.password}@${props.cluster}.mongodb.net`;
  }
}
