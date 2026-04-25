import { SQLiteClient } from './client';
import { getAvailableEngines, getEngineByName } from './registry';

// Register default engines for backwards compatibility
import './adapters/engine/browser/sqljs';
import './adapters/engine/node/better-sqlite3';

export interface CreateClientOptions {
  /** Explicitly select which engine to use */
  engine?: string;
}

/**
 * Create a new SQLite client instance
 * @param path Database path / identifier
 * @param options Configuration options
 */
export async function createClient(path: string, options: CreateClientOptions = {}): Promise<SQLiteClient> {
  const isBrowser = typeof window !== 'undefined';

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

export * from './interfaces/IDatabase';
export * from './interfaces/IStorage';
export * from './registry';
export { SQLiteClient };
