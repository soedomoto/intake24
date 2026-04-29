export interface ITransactionClient {
  query: <T>(sql: string, params?: any[]) => Promise<T[]>;
  exec: (sql: string) => Promise<void>;
  lastInsertId: () => Promise<bigint | string | null>;
}

export interface IDatabase {
  query: <T>(sql: string, params?: any[]) => Promise<T[]>;
  exec: (sql: string) => Promise<void>;
  serialize: () => Promise<Uint8Array>;
  load: (data: Uint8Array) => Promise<void>;
  transaction: <T>(callback: (tx: ITransactionClient) => Promise<T>) => Promise<T>;
  lastInsertId: () => Promise<bigint | string | null>;
  /**
   * Check if database engine handles persistence natively
   * @returns True if engine does not require manual serialization for persistence
   */
  isPersisted?: () => boolean;
}
