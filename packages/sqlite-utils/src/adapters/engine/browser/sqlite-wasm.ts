import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import { IDatabase } from '../../../interfaces/IDatabase';
import { registerEngine } from '../../../registry';

class SqliteWasmEngine implements IDatabase {
  private db: any;
  private usingOpfs: boolean;
  private dbPath: string;

  private constructor(db: any, dbPath: string, usingOpfs: boolean) {
    this.db = db;
    this.dbPath = dbPath;
    this.usingOpfs = usingOpfs;
  }

  static async create(path: string, _isBrowser: boolean, initialData?: Uint8Array): Promise<{ engine: SqliteWasmEngine }> {
    const sqlite3 = await sqlite3InitModule();

    let db: any;
    let usingOpfs = false;

    if (initialData) {
      // Always use in-memory when initial buffer is provided
      db = new sqlite3.oo1.DB(':memory:', 'ct');
      db.deserialize(initialData);
    }
    else {
      const dbPath = `/${path}.sqlite3`;
      if ('opfs' in sqlite3.oo1) {
        // Use OPFS native persistence directly
        db = new sqlite3.oo1.OpfsDb(dbPath, 'ct');
        usingOpfs = true;
      }
      else {
        // Fallback to in-memory with manual serialization
        db = new sqlite3.oo1.DB(':memory:', 'ct');
      }
    }

    const instance = new SqliteWasmEngine(db, path, usingOpfs);
    return { engine: instance };
  }

  async exec(sql: string): Promise<void> {
    this.db.exec(sql);
  }

  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    const result: T[] = [];
    this.db.exec({
      sql,
      bind: params,
      rowMode: 'object',
      callback: (row: any) => {
        result.push(row as T);
      },
    });
    return result;
  }

  async serialize(): Promise<Uint8Array> {
    return this.db.serialize();
  }

  async load(data: Uint8Array): Promise<void> {
    this.db.close();
    const sqlite3 = await sqlite3InitModule();
    this.db = new sqlite3.oo1.DB(':memory:', 'ct');
    this.db.deserialize(data);
    this.usingOpfs = false;
  }

  isPersisted(): boolean {
    return this.usingOpfs;
  }
}

// Register official SQLite WASM engine (higher priority than sql.js)
registerEngine({
  name: 'sqlite-wasm',
  environment: 'browser',
  create: (path: string, isBrowser: boolean, initialData?: Uint8Array) => SqliteWasmEngine.create(path, isBrowser, initialData),
  isAvailable: () => typeof window !== 'undefined' && 'WebAssembly' in window,
  priority: 20,
});

export { SqliteWasmEngine };
