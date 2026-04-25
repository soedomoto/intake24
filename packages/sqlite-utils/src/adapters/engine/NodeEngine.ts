import Database from 'better-sqlite3';
import { IDatabase } from '../../interfaces/IDatabase';

export class NodeEngine implements IDatabase {
  private db: any;
  constructor(data?: Uint8Array) {
    this.db = new Database(data ? Buffer.from(data) : ':memory:');
  }

  async exec(sql: string) { this.db.exec(sql); }
  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    return this.db.prepare(sql).all(params) as T[];
  }

  async serialize() { return new Uint8Array(this.db.serialize()); }

  async load(data: Uint8Array): Promise<void> {
    this.db.close();
    this.db = new Database(Buffer.from(data));
  }
}
