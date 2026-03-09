import type { RPCRequest } from './worker.types';
import { RpcProvider } from 'worker-rpc';
import SearchWorker from './search.worker?worker';
import SqliteWorker from './sqlite.worker?worker';

export const search = new SearchWorker({ name: 'search-worker' });
export const sqlite = new SqliteWorker({ name: 'sqlite-worker' });

// eslint-disable-next-line import/no-mutable-exports
export let mainRpc: RpcProvider;

async function init() {
  const registration = await navigator.serviceWorker.ready;
  const sw = registration.active!;

  // 1. Setup Main Thread's own RPC link to SW
  mainRpc = new RpcProvider(msg => sw.postMessage(msg));
  navigator.serviceWorker.onmessage = (e: MessageEvent) => mainRpc.dispatch(e.data);

  mainRpc.registerRpcHandler('logMessage', async (msg) => {
    console.log('[Main Thread] Received:', msg);
  });

  // 2. Spawn multiple Web Workers and connect them to the SW
  const workers: Record<string, Worker> = { search, sqlite };
  for (const id in workers) {
    const worker = workers[id];
    const channel = new MessageChannel();

    // Send port 1 to SW
    sw.postMessage({ type: 'INIT_PORT', id, port: channel.port1 }, [channel.port1]);
    // Send port 2 to Worker
    worker.postMessage({ type: 'INIT_PORT', id, port: channel.port2 }, [channel.port2]);
  }

  // 3. CALL: Trigger a broadcast from the Main Thread
  setTimeout(() => {
    mainRpc.rpc('broadcastToAll', 'Hello everyone from the UI!');
  }, 2000);
}

/**
 * Helper function to execute SQLite queries via RPC
 * @param query - SQL query string
 * @param values - Query parameter values
 * @returns Promise resolving to array of query results with type T
 */
export async function sqliteQuery<T>(query: string, values: unknown[] = []): Promise<T[]> {
  return mainRpc.rpc<RPCRequest<'proxyToWorker'>, T[]>('proxyToWorker', {
    workerId: 'sqlite',
    method: 'sqliteExecute',
    payload: {
      query,
      values,
    },
  });
}

init();
