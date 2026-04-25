import { IDatabase } from './interfaces/IDatabase';
import { IStorage } from './interfaces/IStorage';

export class SQLiteClient {
  constructor(private db: IDatabase, private storage?: IStorage) {}

  async findMany<T>(table: string, where?: Record<string, any>): Promise<T[]> {
    let sql = `SELECT * FROM ${table}`;
    const values: any[] = [];
    if (where) {
      const keys = Object.keys(where);
      sql += ` WHERE ${keys.map((k) => {
        values.push(where[k]);
        return `${k} = ?`;
      }).join(' AND ')}`;
    }
    return this.db.query<T>(sql, values);
  }

  async create(table: string, data: Record<string, any>) {
    const keys = Object.keys(data);
    const placeholders = keys.map(() => '?').join(', ');
    const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
    await this.db.exec(sql);
    await this.save();
  }

  async $queryRaw<T>(sql: string, ...params: any[]): Promise<T[]> {
    return this.db.query<T>(sql, params);
  }

  private async save() {
    // Skip if engine handles persistence natively OR no storage available
    if ((!this.db.isPersisted || !this.db.isPersisted()) && this.storage) {
      const data = await this.db.serialize();
      await this.storage.write(data);
    }
  }
}
