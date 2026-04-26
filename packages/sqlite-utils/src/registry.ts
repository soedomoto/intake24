import { IDatabase } from './interfaces/IDatabase';

export interface EngineProvider {
  /** Unique identifier for the engine */
  name: string;

  /** Supported runtime environment */
  environment: 'browser' | 'node' | 'universal';

  /**
   * Create and initialize a new database instance
   * @param path Database path/identifier
   * @param isBrowser True if running in browser environment
   * @param initialData Optional initial database buffer to load
   */
  create: (path: string, isBrowser: boolean, initialData?: Uint8Array) => Promise<{
    engine: IDatabase;
    storage?: any;
  }>;

  /**
   * Check if this engine is available in the current environment
   * @returns True if engine can be used
   */
  isAvailable: () => boolean;

  /** Priority for auto-selection (higher = preferred) */
  priority?: number;
}

/** Registry of all available database engines */
const engineRegistry: EngineProvider[] = [];

/**
 * Register a new database engine provider
 * @param provider Engine provider definition
 */
export function registerEngine(provider: EngineProvider): void {
  const existingIndex = engineRegistry.findIndex(e => e.name === provider.name);
  if (existingIndex !== -1) {
    engineRegistry[existingIndex] = provider;
  }
  else {
    engineRegistry.push(provider);
  }
}

/**
 * Get all registered engine providers for current environment
 */
export function getAvailableEngines(): EngineProvider[] {
  const isBrowser = typeof window !== 'undefined';

  return engineRegistry.filter((engine) => {
    if (engine.environment === 'universal')
      return true;
    if (isBrowser && engine.environment === 'browser')
      return true;
    if (!isBrowser && engine.environment === 'node')
      return true;
    return false;
  }).filter(engine => engine.isAvailable()).sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

/**
 * Get engine provider by name
 * @param name Engine identifier
 */
export function getEngineByName(name: string): EngineProvider | undefined {
  return engineRegistry.find(engine => engine.name === name);
}

/**
 * Clear all registered engines (for testing)
 */
export function clearEngineRegistry(): void {
  engineRegistry.length = 0;
}
