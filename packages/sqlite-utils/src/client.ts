import { IDatabase } from './interfaces/IDatabase';
import { IStorage } from './interfaces/IStorage';

/**
 * Comparison operators for query conditions
 */
export type ComparisonOperator = 'gt' | 'gte' | 'lt' | 'lte' | 'ne' | 'neq' | 'like';

/**
 * Array operators for IN/NOT IN queries
 */
export type ArrayOperator = 'in' | 'nin';

/**
 * Range operator for BETWEEN queries
 */
export type RangeOperator = 'between';

/**
 * All supported operators
 */
export type QueryOperator = ComparisonOperator | ArrayOperator | RangeOperator;

/**
 * Operator value definitions
 */
export type OperatorValue<T extends QueryOperator> =
  T extends ComparisonOperator ? string | number | boolean
    : T extends ArrayOperator ? Array<string | number | boolean>
      : T extends RangeOperator ? [string | number, string | number]
        : never;

/**
 * Operator condition: { operator: value }
 * Example: { 'in': ['a', 'b'] }, { 'gt': 30 }
 */
export type OperatorCondition = {
  [K in QueryOperator]?: OperatorValue<K>;
};

/**
 * Field condition can be:
 * - A direct value for equality check
 * - null for IS NULL check
 * - An operator object for complex conditions
 */
export type FieldCondition = string | number | boolean | null | OperatorCondition;

/**
 * Field-based where clause: { field: condition, field2: condition }
 * Index signature allows any string key for field names
 */
export type FieldWhereClause = {
  [key: string]: FieldCondition;
};

/**
 * OR-based where clause: { or: {...} }
 * Nested conditions must be a valid WhereClause
 */
export type OrWhereClause = {
  or: WhereClause;
};

/**
 * AND-based where clause: { and: {...} }
 * Nested conditions must be a valid WhereClause
 */
export type AndWhereClause = {
  and: WhereClause;
};

/**
 * Main where clause type - discriminated union
 * - FieldWhereClause: { field: value, field2: { 'in': [...] } }
 * - OrWhereClause: { or: {...} }
 * - AndWhereClause: { and: {...} }
 *
 * Type system prevents invalid mixing like { field: value, or: {...} }
 */
export type WhereClause = FieldWhereClause | OrWhereClause | AndWhereClause;

/**
 * Advanced find options for pagination and field selection
 */
export interface FindManyOptions<T, K extends keyof T = keyof T> {
  where?: WhereClause;
  skip?: number;
  take?: number;
  select?: readonly K[];
}

export class SQLiteClient {
  constructor(private db: IDatabase, private storage?: IStorage) { }

  private buildWhereClause(where: WhereClause, values: any[]): string {
    const conditions: string[] = [];

    for (const [key, value] of Object.entries(where)) {
      const condition = this.buildCondition(key, value, values);
      conditions.push(condition);
    }

    return conditions.join(' AND ');
  }

  private buildCondition(field: string, value: any, values: any[]): string {
    // Handle nested operators: { field: { 'in': [...] } }
    if (value !== null && typeof value === 'object' && !Array.isArray(value)) {
      // Check if this is a logical operator that should be handled by buildWhereClause
      if (field === 'or' || field === 'and') {
        const conditions: string[] = [];
        for (const [key, val] of Object.entries(value as Record<string, any>)) {
          const condition = this.buildCondition(key, val, values);
          conditions.push(condition);
        }
        const operator = field === 'or' ? 'OR' : 'AND';
        return `(${conditions.join(` ${operator} `)})`;
      }

      const operator = Object.keys(value)[0];
      const operatorValue = value[operator];

      switch (operator) {
        case 'in': {
          // Handle IN operator: { 'in': [val1, val2, val3] }
          if (!Array.isArray(operatorValue)) {
            throw new TypeError('IN operator requires an array value');
          }
          const placeholders = operatorValue.map(() => '?').join(', ');
          values.push(...operatorValue);
          return `${field} IN (${placeholders})`;
        }

        case 'nin': {
          // Handle NOT IN operator
          if (!Array.isArray(operatorValue)) {
            throw new TypeError('NIN operator requires an array value');
          }
          const ninPlaceholders = operatorValue.map(() => '?').join(', ');
          values.push(...operatorValue);
          return `${field} NOT IN (${ninPlaceholders})`;
        }

        case 'gt':
          values.push(operatorValue);
          return `${field} > ?`;

        case 'gte':
          values.push(operatorValue);
          return `${field} >= ?`;

        case 'lt':
          values.push(operatorValue);
          return `${field} < ?`;

        case 'lte':
          values.push(operatorValue);
          return `${field} <= ?`;

        case 'ne':
        case 'neq':
          values.push(operatorValue);
          return `${field} != ?`;

        case 'like':
          values.push(operatorValue);
          return `${field} LIKE ?`;

        case 'between': {
          if (!Array.isArray(operatorValue) || operatorValue.length !== 2) {
            throw new TypeError('BETWEEN operator requires an array with 2 values');
          }
          values.push(operatorValue[0], operatorValue[1]);
          return `${field} BETWEEN ? AND ?`;
        }

        default:
          throw new TypeError(`Unknown operator: ${operator}`);
      }
    }

    // Simple equality
    if (value === null) {
      return `${field} IS NULL`;
    }

    values.push(value);
    return `${field} = ?`;
  }

  async findMany<T, K extends keyof T = keyof T>(table: string, options?: FindManyOptions<T, K>): Promise<Pick<T, K>[] | T[]> {
    const skip = options?.skip ?? 0;
    const take = options?.take ?? 20;
    const selectFields = options?.select && options.select.length > 0
      ? (options.select as readonly string[]).join(', ')
      : '*';

    let sql = `SELECT ${selectFields} FROM ${table}`;
    const values: any[] = [];

    if (options?.where) {
      const whereClause = this.buildWhereClause(options.where, values);
      if (whereClause) {
        sql += ` WHERE ${whereClause}`;
      }
    }

    sql += ` LIMIT ? OFFSET ?`;
    values.push(take, skip);

    return this.db.query<T>(sql, values);
  }

  async create(table: string, data: Record<string, any>) {
    const keys = Object.keys(data);
    const placeholders = keys.map(() => '?').join(', ');
    const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
    await this.db.query(sql, Object.values(data));
    await this.save();
  }

  async $queryRaw<T>(sql: string, ...params: any[]): Promise<T[]> {
    return this.db.query<T>(sql, params);
  }

  async $transaction<T>(callback: (tx: SQLiteClient) => Promise<T>): Promise<T> {
    return this.db.transaction(async (dbTx) => {
      const txClient = new SQLiteClient(
        {
          query: dbTx.query,
          exec: dbTx.exec,
          lastInsertId: dbTx.lastInsertId,
          serialize: async () => {
            throw new Error('Cannot serialize within a transaction');
          },
          load: async () => {
            throw new Error('Cannot load within a transaction');
          },
          transaction: async () => {
            throw new Error('Nested transactions are not supported');
          },
        },
        this.storage,
      );
      return callback(txClient);
    });
  }

  async lastInsertId(): Promise<bigint | string | null> {
    return this.db.lastInsertId();
  }

  private async save() {
    // Skip if engine handles persistence natively OR no storage available
    if ((!this.db.isPersisted || !this.db.isPersisted()) && this.storage) {
      const data = await this.db.serialize();
      await this.storage.write(data);
    }
  }
}
