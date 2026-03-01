import type { SearchWorkerParam, SyncWorkerParam } from './services/sync.service/worker.types';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare let self: ServiceWorkerGlobalScope;

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

const CACHE_NAME = 'survey-images-large';

// 1. Dynamic Routing for S3/MinIO
registerRoute(
  ({ url }) => url.searchParams.has('X-Amz-Credential'),
  new CacheFirst({
    cacheName: CACHE_NAME,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 500000, // Large enough for your survey
        maxAgeSeconds: 60 * 60 * 24 * 90, // 90 Days for long surveys
      }),
    ],
  }),
);

// 2. Optimized Bulk Downloader
self.addEventListener('message', async (event) => {
  const data = event.data as (SyncWorkerParam | SearchWorkerParam);
  if (data?.procedure === 'cacheImages') {
    const urls = data.params || [];
    const cache = await caches.open(CACHE_NAME);

    // Process in chunks of 10 to not choke the browser/network
    const CHUNK_SIZE = 10;
    for (let i = 0; i < urls.length; i += CHUNK_SIZE) {
      const chunk = urls.slice(i, i + CHUNK_SIZE);

      await Promise.all(chunk.map(async (url: string) => {
        try {
          // Check if already in cache to save bandwidth
          const existing = await cache.match(url);
          if (existing)
            return;

          const response = await fetch(url, { mode: 'cors' });
          if (response.ok) {
            await cache.put(url, response);
          }
        }
        catch (err: any) {
          console.error('Failed to cache image:', url, ':', err.toString());
        }
      }));

      // Report progress back to Vue UI
      const progress = Math.round(((i + chunk.length) / urls.length) * 100);
      event.source?.postMessage({ type: 'CACHE_PROGRESS', progress });
    }
  }
});
