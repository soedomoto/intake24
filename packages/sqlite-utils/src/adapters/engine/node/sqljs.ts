import initSqlJs from 'sql.js';
import { IDatabase } from '../../../interfaces/IDatabase';
import { registerEngine } from '../../../registry';
import { NodeStorage } from '../../storage/NodeStorage';

class NodeSqlJsEngine implements IDatabase {
  private db: any;

  static async create(path: string, _isBrowser: boolean, initialData?: Uint8Array): Promise<{ engine: NodeSqlJsEngine; storage: NodeStorage }> {
    const SQL = await initSqlJs();
    const instance = new NodeSqlJsEngine();

    const storage = new NodeStorage(path);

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
    const SQL = await initSqlJs();
    this.db = new SQL.Database(data);
  }
}

// Register sql.js fallback engine for Node.js (lower priority than native engine)
registerEngine({
  name: 'sqljs-node',
  environment: 'node',
  create: (path: string, isBrowser: boolean, initialData?: Uint8Array) => NodeSqlJsEngine.create(path, isBrowser, initialData),
  isAvailable: () => typeof window === 'undefined',
  priority: 5,
});

export { NodeSqlJsEngine };
