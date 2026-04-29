import { SQLiteClient } from './client';
import { getAvailableEngines, getEngineByName } from './registry';

// Register default engines for backwards compatibility
// import './adapters/engine/browser/sqljs';
// import './adapters/engine/node/better-sqlite3';

export interface CreateClientOptions {
  /** Explicitly select which engine to use */
  engine?: 'sqljs' | 'better-sqlite3' | 'sqlite-wasm';
}

async function importEnginesForEnvironment(options: CreateClientOptions): Promise<void> {
  const isBrowser = typeof window !== 'undefined';

  if (isBrowser) {
    if (options.engine === 'sqljs') {
      await import('./adapters/engine/browser/sqljs');
    }
    else if (options.engine === 'sqlite-wasm') {
      await import('./adapters/engine/browser/sqlite-wasm');
    }
  }
  else {
    if (options.engine === 'better-sqlite3') {
      await import('./adapters/engine/node/better-sqlite3');
    }
    else if (options.engine === 'sqljs') {
      await import('./adapters/engine/node/sqljs');
    }
  }
}

/**
 * Create a new SQLite client instance
 * @param path Database path / identifier
 * @param options Configuration options
 */
export async function createClient(path: string, options: CreateClientOptions = {}): Promise<SQLiteClient> {
  const isBrowser = typeof window !== 'undefined';

  await importEnginesForEnvironment(options);

  // Find appropriate engine
  let result;

  if (options.engine) {
    const engineProvider = getEngineByName(options.engine);
    if (!engineProvider) {
      throw new Error(`Engine '${options.engine}' is not registered or not available in this environment`);
    }
    result = await engineProvider.create(path, isBrowser);
  }
  else {
    const availableEngines = getAvailableEngines();
    if (availableEngines.length === 0) {
      throw new Error('No SQLite engines available in this environment. Register at least one engine adapter.');
    }
    // Use highest priority available engine
    result = await availableEngines[0].create(path, isBrowser);
  }

  return new SQLiteClient(result.engine, result.storage);
}

/**
 * Create a new SQLite client instance directly from database buffer
 * Forces all engines to operate in in-memory mode
 * @param buffer SQLite database buffer
 * @param options Configuration options
 */
export async function createClientFromBuffer(
  buffer: Uint8Array,
  options: CreateClientOptions = {},
): Promise<SQLiteClient> {
  const isBrowser = typeof window !== 'undefined';
  const tempPath = `in-memory-${Date.now()}`;

  await importEnginesForEnvironment(options);

  let result;

  if (options.engine) {
    const engineProvider = getEngineByName(options.engine);
    if (!engineProvider) {
      throw new Error(`Engine '${options.engine}' is not registered or not available in this environment`);
    }
    result = await engineProvider.create(tempPath, isBrowser, buffer);
  }
  else {
    const availableEngines = getAvailableEngines();
    if (availableEngines.length === 0) {
      throw new Error('No SQLite engines available in this environment. Register at least one engine adapter.');
    }
    // Use highest priority available engine
    result = await availableEngines[0].create(tempPath, isBrowser, buffer);
  }

  return new SQLiteClient(result.engine, result.storage);
}

export type { AndWhereClause, ArrayOperator, ComparisonOperator, FieldCondition, FieldWhereClause, OperatorCondition, OperatorValue, OrWhereClause, QueryOperator, RangeOperator, WhereClause } from './client';
export * from './interfaces/IDatabase';
export * from './interfaces/IStorage';
export { SQLiteClient };
export * from './registry';
