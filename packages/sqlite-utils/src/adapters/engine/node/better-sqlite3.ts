import Database from 'better-sqlite3';
import { IDatabase } from '../../../interfaces/IDatabase';
import { registerEngine } from '../../../registry';

class BetterSqlite3Engine implements IDatabase {
  private db: any;

  static async create(path: string, _isBrowser: boolean, initialData?: Uint8Array): Promise<{ engine: BetterSqlite3Engine }> {
    const instance = new BetterSqlite3Engine();

    if (initialData) {
      // Always use in-memory when initial buffer is provided
      instance.db = new Database(':memory:');
      instance.db.deserialize(Buffer.from(initialData));
    }
    else {
      instance.db = new Database(path);
    }

    return { engine: instance };
  }

  async exec(sql: string): Promise<void> {
    this.db.exec(sql);
  }

  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    return this.db.prepare(sql).all(params) as T[];
  }

  async serialize(): Promise<Uint8Array> {
    return new Uint8Array(this.db.serialize());
  }

  async load(data: Uint8Array): Promise<void> {
    this.db.close();
    this.db = new Database(Buffer.from(data));
  }
}

// Register as default Node.js engine
registerEngine({
  name: 'better-sqlite3',
  environment: 'node',
  create: (path: string, isBrowser: boolean, initialData?: Uint8Array) => BetterSqlite3Engine.create(path, isBrowser, initialData),
  isAvailable: () => typeof window === 'undefined',
  priority: 10,
});

export { BetterSqlite3Engine };
