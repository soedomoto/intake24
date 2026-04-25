import initSqlJs from 'sql.js';
import { IDatabase } from '../../interfaces/IDatabase';

export class BrowserEngine implements IDatabase {
  private db: any;
  static async create(data?: Uint8Array) {
    const SQL = await initSqlJs({ locateFile: file => `https://sql.js.org/dist/${file}` });
    const instance = new BrowserEngine();
    instance.db = new SQL.Database(data);
    return instance;
  }

  async exec(sql: string) { this.db.run(sql); }
  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    const stmt = this.db.prepare(sql);
    stmt.bind(params);
    const rows = [];
    while (stmt.step()) rows.push(stmt.getAsObject() as T);
    stmt.free();
    return rows;
  }

  async serialize() { return this.db.export(); }

  async load(data: Uint8Array): Promise<void> {
    this.db.close();
    const SQL = await initSqlJs({ locateFile: file => `https://sql.js.org/dist/${file}` });
    this.db = new SQL.Database(data);
  }
}
