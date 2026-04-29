import initSqlJs from 'sql.js';
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url';
import { IDatabase, ITransactionClient } from '../../../interfaces/IDatabase';
import { registerEngine } from '../../../registry';
import { BrowserStorage } from '../../storage/BrowserStorage';

class SqlJsEngine implements IDatabase {
  private db: any;

  static async create(path: string, _isBrowser: boolean, initialData?: Uint8Array): Promise<{ engine: SqlJsEngine; storage: BrowserStorage }> {
    const SQL = await initSqlJs({ locateFile: () => wasmUrl });
    const instance = new SqlJsEngine();

    const storage = new BrowserStorage(path);

    if (initialData) {
      instance.db = new SQL.Database(initialData);
    }
    else {
      const data = await storage.read();
      instance.db = new SQL.Database(data || undefined);
    }

    return { engine: instance, storage };
  }

  async exec(sql: string): Promise<void> {
    this.db.run(sql);
  }

  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const rows: T[] = [];
    while (stmt.step()) {
      rows.push(stmt.getAsObject() as T);
    }
    stmt.free();
    return rows;
  }

  async serialize(): Promise<Uint8Array> {
    return this.db.export();
  }

  async load(data: Uint8Array): Promise<void> {
    this.db.close();
    const SQL = await initSqlJs({ locateFile: file => `https://sql.js.org/dist/${file}` });
    this.db = new SQL.Database(data);
  }

  async transaction<T>(callback: (tx: ITransactionClient) => Promise<T>): Promise<T> {
    const txClient: ITransactionClient = {
      exec: async (sql: string) => {
        this.db.run(sql);
      },
      query: async <U>(sql: string, params: any[] = []) => {
        const stmt = this.db.prepare(sql);
        stmt.bind(params);
        const rows: U[] = [];
        while (stmt.step()) {
          rows.push(stmt.getAsObject() as U);
        }
        stmt.free();
        return rows;
      },
      lastInsertId: async () => {
        const stmt = this.db.prepare('SELECT last_insert_rowid() as id');
        let id: bigint | null = null;
        if (stmt.step()) {
          id = BigInt(stmt.getAsObject().id as number);
        }
        stmt.free();
        return id;
      },
    };

    try {
      this.db.run('BEGIN');
      const result = await callback(txClient);
      this.db.run('COMMIT');
      return result;
    }
    catch (error) {
      this.db.run('ROLLBACK');
      throw error;
    }
  }

  async lastInsertId(): Promise<bigint | string | null> {
    const stmt = this.db.prepare('SELECT last_insert_rowid() as id');
    let id: bigint | null = null;
    if (stmt.step()) {
      id = BigInt(stmt.getAsObject().id as number);
    }
    stmt.free();
    return id;
  }
}

// Register as default browser engine
registerEngine({
  name: 'sqljs',
  environment: 'browser',
  create: (path: string, isBrowser: boolean, initialData?: Uint8Array) => SqlJsEngine.create(path, isBrowser, initialData),
  isAvailable: () => typeof window !== 'undefined',
  priority: 10,
});

export { SqlJsEngine };
