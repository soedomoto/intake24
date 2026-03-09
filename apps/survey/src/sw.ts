import type { RPCRequest, RPCResponse } from './services/sync.service/worker.types';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';
import { RpcProvider } from 'worker-rpc';
import type { EntityEnum, ModelMetadataSchema, SyncEntityResponse } from '@intake24/common/types/http/sync';
import { tsRestClient } from './services/ts-rest.service';

const CACHE_NAME = 'survey-images-large';
declare let self: ServiceWorkerGlobalScope;

// Store all active connections (Main Thread + Workers)
const workerMap = new Map<string, RpcProvider>();

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

registerRoute(
  ({ url }) => url.searchParams.has('X-Amz-Credential'),
  new CacheFirst({
    cacheName: CACHE_NAME,
    plugins: [
      new ExpirationPlugin({
        maxEntries: 500000, // Large enough for a survey
        maxAgeSeconds: 60 * 60 * 24 * 90, // 90 Days for long surveys
      }),
    ],
  }),
);

async function save(rpc: RpcProvider, entity?: ModelMetadataSchema, data?: SyncEntityResponse['data']) {
  if (!entity || !data) {
    console.warn('No entity or data provided for saving to SQLite');
    return;
  }

  // Send to main thread via to sqlite.worker
  rpc.rpc<RPCRequest<'sqliteInsertUpdate'>, RPCResponse<'sqliteInsertUpdate'>>('sqliteInsertUpdate', {
    entity,
    data,
  });
}

async function syncMaster(rpc: RpcProvider, params: RPCRequest<'syncMaster'>) {
  console.log('Syncing master data for survey:', params.surveySlug);

  const limit = 1000;
  const entitiesResp = await tsRestClient.sync.entities();
  if (entitiesResp.status === 200) {
    // Create tables if not exists
    await rpc.rpc<RPCRequest<'sqliteInitDb'>, RPCResponse<'sqliteInitDb'>>('sqliteInitDb', { entities: entitiesResp.body });

    // Check which entities have new data
    const entityCheckBody = await Promise.all(entitiesResp.body.map(async (entity) => {
      const entityName = `${entity.schema}${entity.modelName}` as EntityEnum;
      const tableName = `${entity.schema.toLowerCase()}_${entity.tableName}`;

      // Get last updated
      const result = await rpc.rpc<RPCRequest<'sqliteExecute'>, RPCResponse<'sqliteExecute'>>('sqliteExecute', {
        query: `SELECT MAX(updated_at) as updated_at FROM ${tableName}`,
      });
      const [row] = result as { updatedAt: string }[];

      return {
        entity,
        entityName,
        since: row.updatedAt ? new Date(row.updatedAt) : undefined,
      };
    }));

    const checkDataResp = await tsRestClient.sync.checkData({
      body: entityCheckBody.map(({ entityName, since }) => ({ entity: entityName, since })),
    });

    if (checkDataResp.status === 200) {
      for (const entityName of checkDataResp.body.entities) {
        const { entity, since } = entityCheckBody.find(e => e.entityName === entityName) || {};

        let versionsResp = await tsRestClient.sync.entity({
          params: {
            entity: entityName,
          },
          body: {
            surveySlug: params.surveySlug,
            pagination: { offset: 0, limit },
            since,
          },
        });

        if (versionsResp.status === 200) {
          const pagination = versionsResp.body?.meta?.pagination;
          const totalPages = pagination ? Math.ceil(pagination.total / pagination.limit) : 0;
          save(rpc, entity, versionsResp.body.data as SyncEntityResponse['data']);

          // page 1 is already fetched, so start from page 2
          for (let page = 1; page < totalPages; page++) {
            versionsResp = await tsRestClient.sync.entity({
              params: {
                entity: entityName,
              },
              body: {
                surveySlug: params.surveySlug,
                pagination: { offset: page * limit, limit },
                since,
              },
            });
            if (versionsResp.status === 200) {
              save(rpc, entity, versionsResp.body.data as SyncEntityResponse['data']);
            }
          }
        }
      }
    }
  }
}

self.addEventListener('message', (event) => {
  // Internal setup: Receiving a new Web Worker port
  if (event.data.type === 'INIT_PORT') {
    const port = event.data.port;
    setupRpc(event.data.id, port, msg => port.postMessage(msg));
    return;
  }

  // Internal setup: Direct message from Main Thread
  if (event.source instanceof Client) {
    const client = event.source;
    setupRpc('main', event.data, msg => client.postMessage(msg));
  }
});

function setupRpc(id: string, dispatchSource: any, sendFn: (msg: any) => void) {
  const rpc = new RpcProvider(sendFn);
  workerMap.set(id, rpc);

  // HANDLER: SW-specific logic
  rpc.registerRpcHandler<RPCRequest<'calculateSquare'>, RPCResponse<'calculateSquare'>>('calculateSquare', async (n: number) => n * n);

  rpc.registerRpcHandler<RPCRequest<'syncMaster'>, RPCResponse<'syncMaster'>>('syncMaster', async (params) => {
    console.log('Syncing master data for survey:', params.surveySlug, workerMap);

    if (workerMap.get('sqlite'))
      syncMaster(workerMap.get('sqlite')!, params);
  });

  // HANDLER: The "Broker" logic (Forwarding)
  rpc.registerRpcHandler<RPCRequest<'proxyToWorker'>, RPCResponse<'proxyToWorker'>>('proxyToWorker', async (params: { workerId: string; method: string; payload: any }) => {
    const worker = workerMap.get(params.workerId);
    if (!worker) {
      throw new Error(`Worker with ID ${params.workerId} not found`);
    }
    return await worker.rpc(params.method, params.payload);
  });

  rpc.registerRpcHandler<RPCRequest<'broadcastToAll'>, RPCResponse<'broadcastToAll'>>('broadcastToAll', async (msg: string) => {
    workerMap.forEach(conn => conn.rpc('logMessage', `Broadcast: ${msg}`));
    return true;
  });

  // Start processing
  if (dispatchSource.onmessage !== undefined) {
    dispatchSource.onmessage = (e: MessageEvent) => rpc.dispatch(e.data);
  }
  else {
    rpc.dispatch(dispatchSource);
  }
}
