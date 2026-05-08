import type { SWApis } from './types';
import * as Comlink from 'comlink';
import SqliteWorker from './sqlite.worker?worker';

let swApi: Comlink.Remote<SWApis> | undefined;

async function init() {
  const registration = await navigator.serviceWorker.ready;
  const sw = registration.active!;
  const sqlite = new SqliteWorker({ name: 'sqlite-worker' });

  /**
   * Create a channel for SW <-> main thread:
   * - port1: SW
   * - port2: main thread
   */
  const swChannel = new MessageChannel();
  sw.postMessage({ type: 'INIT_COMLINK_PORT', port: swChannel.port1 }, [swChannel.port1]);
  swApi = Comlink.wrap<SWApis>(swChannel.port2);

  /**
   * Create a channel for SW <-> SQLite Worker:
   * - port1: SQLite Worker
   * - port2: SW
   */
  const sqChannel = new MessageChannel();
  sqlite.postMessage({ type: 'INIT_COMLINK_PORT', port: sqChannel.port1 }, [sqChannel.port1]);
  await swApi.initSQLite(Comlink.transfer(sqChannel.port2, [sqChannel.port2]));
}

/**
 * Waits for the Service Worker API to be initialized and returns the API proxy.
 * @param timeout Maximum time to wait for initialization (default: 3000ms)
 * @returns Promise that resolves to the Service Worker API proxy or rejects if initialization fails within the timeout
 */
function getSWApi(timeout = 3000): Promise<Comlink.Remote<SWApis>> {
  return new Promise<Comlink.Remote<SWApis>>((resolve, reject) => {
    const checkInterval = setInterval(() => {
      if (swApi) {
        clearInterval(checkInterval);
        resolve(swApi);
      }
    }, 100);

    setTimeout(() => {
      clearInterval(checkInterval);
      reject(new Error('Service Worker API not initialized'));
    }, timeout);
  });
}

export async function sqliteQuery<T>(query: string, values: unknown[] | Record<string, unknown> = []): Promise<T[]> {
  return (await (await getSWApi()).sqlite).sqliteExecute(query, values);
}

export const syncMaster: SWApis['syncMaster'] | undefined = async (params, callback) => {
  return (await getSWApi()).syncMaster(
    params,
    callback ? Comlink.proxy(callback) : undefined,
  );
};

export const searchFood: SWApis['searchFood'] | undefined = async (params) => {
  const api = await getSWApi();
  const results = await api.searchFood(params);
  return results ?? { hits: [] } as any;
};

init();
