export interface IDatabase {
  query: <T>(sql: string, params?: any[]) => Promise<T[]>;
  exec: (sql: string) => Promise<void>;
  serialize: () => Promise<Uint8Array>;
  load: (data: Uint8Array) => Promise<void>;
}
