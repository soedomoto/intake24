export interface IDatabase {
  query: <T>(sql: string, params?: any[]) => Promise<T[]>;
  exec: (sql: string) => Promise<void>;
  serialize: () => Promise<Uint8Array>;
  load: (data: Uint8Array) => Promise<void>;
  /**
   * Check if database engine handles persistence natively
   * @returns True if engine does not require manual serialization for persistence
   */
  isPersisted?: () => boolean;
}
