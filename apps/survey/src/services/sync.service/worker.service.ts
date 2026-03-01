import type { SearchWorkerParam, SyncWorkerParam } from './worker.types';
import SearchWorker from './search.worker?worker';
import SyncWorker from './sync.worker?worker';

export const syncWorker = new SyncWorker({ name: 'sync-worker' });
export const searchWorker = new SearchWorker({ name: 'search-worker' });

syncWorker.onmessage = (e) => {
  const data = e.data as (SyncWorkerParam);

  console.log('SyncWorker received message', data.procedure, data.params);

  if (data?.procedure === 'cacheImages') {
    navigator.serviceWorker.ready.then((registration) => {
      registration.active?.postMessage(data as SyncWorkerParam);
    });
  }
};

export function runInWorker<T>(worker: Worker, message: SyncWorkerParam | SearchWorkerParam) {
  if (!message?.id)
    message.id = crypto.randomUUID();

  return new Promise<{ procedure: string; data?: T }>((resolve, reject) => {
    worker.onmessage = (e) => {
      const data = e.data as (SyncWorkerParam | SearchWorkerParam) & { data?: T };

      if (data?.id === message.id) {
        return resolve({ procedure: data.procedure, data: data.data });
      }
    };

    worker.onerror = (e) => {
      console.error('Worker error:', e);
      return reject(e);
    };

    worker.postMessage(message);
  });
};
