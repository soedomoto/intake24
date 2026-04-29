import { IDatabase, ITransactionClient } from '../../../interfaces/IDatabase';
import { registerEngine } from '../../../registry';

type WorkerMessageType = 'init' | 'create' | 'exec' | 'query' | 'serialize' | 'load' | 'cleanup' | 'transaction-begin' | 'transaction-commit' | 'transaction-rollback' | 'last-insert-id';

interface WorkerRequest {
  id: string;
  type: WorkerMessageType;
  dbId?: string;
  path?: string;
  sql?: string;
  params?: any[];
  data?: Uint8Array;
  initialData?: Uint8Array;
}

interface WorkerResponse {
  id: string;
  success: boolean;
  error?: string;
  usingOpfs?: boolean;
  result?: any[];
  data?: Uint8Array;
  lastInsertId?: number;
}

class SqliteWasmEngine implements IDatabase {
  private worker: Worker;
  private dbId: string;
  private usingOpfs: boolean;
  private dbPath: string;
  private pendingRequests: Map<string, (response: WorkerResponse) => void> = new Map();
  private requestCounter: number = 0;

  private constructor(worker: Worker, dbId: string, dbPath: string, usingOpfs: boolean) {
    this.worker = worker;
    this.dbId = dbId;
    this.dbPath = dbPath;
    this.usingOpfs = usingOpfs;

    this.worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const resolve = this.pendingRequests.get(event.data.id);
      if (resolve) {
        this.pendingRequests.delete(event.data.id);
        resolve(event.data);
      }
    };
  }

  private async sendToWorker(type: WorkerMessageType, payload?: any): Promise<WorkerResponse> {
    const id = `${this.dbId}-${++this.requestCounter}`;
    const message: WorkerRequest = {
      id,
      type,
      dbId: this.dbId,
      ...payload,
    };

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, (response: WorkerResponse) => {
        if (response.success) {
          resolve(response);
        }
        else {
          reject(new Error(response.error));
        }
      });
      this.worker.postMessage(message);
    });
  }

  static async create(path: string, _isBrowser: boolean, initialData?: Uint8Array): Promise<{ engine: SqliteWasmEngine }> {
    // @ts-expect-error - import.meta is valid in ES modules (browser context)
    const workerUrl = new URL('./sqlite-wasm/worker.ts', import.meta.url);
    const worker = new Worker(workerUrl, { type: 'module' });
    const dbId = initialData ? `db-${Math.random().toString(36).substr(2, 9)}` : path;

    // Initialize worker
    const initResponse = await new Promise<WorkerResponse>((resolve, _reject) => {
      const id = `${dbId}-init`;
      const messageHandler = (event: MessageEvent<WorkerResponse>) => {
        if (event.data.id === id) {
          worker.removeEventListener('message', messageHandler);
          resolve(event.data);
        }
      };
      worker.addEventListener('message', messageHandler);
      worker.postMessage({ id, type: 'init' } as WorkerRequest);
    });

    if (!initResponse.success) {
      throw new Error(initResponse.error);
    }

    // Create database in worker
    const createResponse = await new Promise<WorkerResponse>((resolve, _reject) => {
      const id = `${dbId}-create`;
      const messageHandler = (event: MessageEvent<WorkerResponse>) => {
        if (event.data.id === id) {
          worker.removeEventListener('message', messageHandler);
          resolve(event.data);
        }
      };
      worker.addEventListener('message', messageHandler);
      worker.postMessage({
        id,
        type: 'create',
        dbId,
        path,
        initialData,
      } as WorkerRequest);
    });

    if (!createResponse.success) {
      throw new Error(createResponse.error);
    }

    const instance = new SqliteWasmEngine(worker, dbId, path, createResponse.usingOpfs!);
    return { engine: instance };
  }

  async exec(sql: string): Promise<void> {
    await this.sendToWorker('exec', { sql });
  }

  async query<T>(sql: string, params: any[] = []): Promise<T[]> {
    const response = await this.sendToWorker('query', { sql, params });
    return response.result as T[];
  }

  async serialize(): Promise<Uint8Array> {
    const response = await this.sendToWorker('serialize');
    return response.data!;
  }

  async load(data: Uint8Array): Promise<void> {
    await this.sendToWorker('load', { data });
    this.usingOpfs = false;
  }

  isPersisted(): boolean {
    return this.usingOpfs;
  }

  async transaction<T>(callback: (tx: ITransactionClient) => Promise<T>): Promise<T> {
    // Begin transaction
    await this.sendToWorker('transaction-begin');

    const txClient: ITransactionClient = {
      exec: async (sql: string) => {
        await this.sendToWorker('exec', { sql });
      },
      query: async <U>(sql: string, params: any[] = []) => {
        const response = await this.sendToWorker('query', { sql, params });
        return response.result as U[];
      },
      lastInsertId: async () => {
        const response = await this.sendToWorker('last-insert-id');
        return response.lastInsertId ? BigInt(response.lastInsertId) : null;
      },
    };

    try {
      const result = await callback(txClient);
      // Commit transaction
      await this.sendToWorker('transaction-commit');
      return result;
    }
    catch (error) {
      // Rollback transaction
      await this.sendToWorker('transaction-rollback');
      throw error;
    }
  }

  async lastInsertId(): Promise<bigint | string | null> {
    const response = await this.sendToWorker('last-insert-id');
    return response.lastInsertId ? BigInt(response.lastInsertId) : null;
  }
}

// Register official SQLite WASM engine (higher priority than sql.js)
registerEngine({
  name: 'sqlite-wasm',
  environment: 'browser',
  create: (path: string, isBrowser: boolean, initialData?: Uint8Array) => SqliteWasmEngine.create(path, isBrowser, initialData),
  isAvailable: () => typeof window !== 'undefined' && 'WebAssembly' in window,
  priority: 20,
});

export { SqliteWasmEngine };
