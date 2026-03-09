// import type { EntityEnum, SyncVersionsResponse } from '@intake24/common/types/http';

// export type SyncWorkerSyncParam = {
//   procedure: 'sync';
//   params: {
//     surveySlug: string;
//   };
//   data?: any;
// };

// export type SyncWorkerSyncSurveyDataParam = {
//   procedure: 'syncSurveyData';
//   params?: {
//     surveyId: string;
//   };
//   data?: any;
// };

// export type SQLiteExecuteParam = {
//   procedure: 'sqliteExecute';
//   params?: {
//     query: string;
//     values?: any[];
//   };
//   data?: any;
// };

// export type SQLiteInsertUpdateParam = {
//   procedure: 'sqliteInsertUpdate';
//   params?: {
//     entity: EntityEnum;
//     data: SyncVersionsResponse['data'];
//   };
//   data?: any;
// };

// export type SyncWorkerCacheImagesParam = {
//   procedure: 'cacheImages';
//   params?: string[];
//   data?: any;
// };

// export type GetFoodDataParam = {
//   procedure: 'getFoodData';
//   params?: {
//     localeId: string;
//     foodCode: string;
//   };
//   data?: any;
// };

// export type GetAsServedSet = {
//   procedure: 'getAsServedSet';
//   params?: {
//     asServedSetId: string;
//   };
//   data?: any;
// };

// export type SQLiteWorkerParam = { id?: string } & (SQLiteInsertUpdateParam | SQLiteExecuteParam);
// export type SyncWorkerParam = { id?: string } & (SyncWorkerSyncParam | SyncWorkerSyncSurveyDataParam | SyncWorkerCacheImagesParam);
// export type SearchWorkerParam = { id?: string } & (GetFoodDataParam | GetAsServedSet);
// export type WorkerParam = SyncWorkerParam | SearchWorkerParam | SQLiteWorkerParam;

import type { UserFoodData } from '@intake24/common/types/http/foods/user-food-data';
import type { ModelMetadataSchema, SyncEntityResponse } from '@intake24/common/types/http/sync';

/**
 * Single source of truth for all worker methods and their request/response types.
 * Maps worker ID -> method name -> {request, response} types.
 */
type WorkerSchemas = {
  sqlite: {
    sqliteInitDb: {
      request?: { entities?: ModelMetadataSchema[] };
      response: void;
    };
    sqliteExecute: {
      request: { query: string; values?: any[] };
      response: Record<string, unknown>[];
    };
    sqliteInsertUpdate: {
      request: { entity: ModelMetadataSchema; data: SyncEntityResponse['data'] };
      response: void;
    };
  };
  search: {
    getFoodData: {
      request: { localeId: string; foodCode: string };
      response: UserFoodData;
    };
  };
};

/**
 * Automatically generate discriminated union for proxyToWorker from WorkerSchemas.
 * Provides type-safe autocomplete: workerId -> method -> payload.
 */
type ProxyToWorkerRequest = {
  [K in keyof WorkerSchemas]: {
    [M in keyof WorkerSchemas[K]]: {
      workerId: K & string;
      method: M & string;
      payload: WorkerSchemas[K][M] extends { request: infer R } ? R : never;
    };
  }[keyof WorkerSchemas[K]];
}[keyof WorkerSchemas];

/**
 * Automatically flatten WorkerSchemas into individual RPC methods.
 */
type UnionToIntersection<U> = (U extends any ? (k: U) => void : never) extends (k: infer I) => void ? I : never;

type FlattenedWorkerMethods = UnionToIntersection<{
  [K in keyof WorkerSchemas]: {
    [M in keyof WorkerSchemas[K]]: Record<M & string, WorkerSchemas[K][M]>
  }[keyof WorkerSchemas[K]]
}[keyof WorkerSchemas]>;

export type SharedRPCSchema = {
  // Methods handled by the Service Worker
  proxyToWorker: {
    request: ProxyToWorkerRequest;
    response: any;
  };
  syncMaster: { request: { surveySlug: string }; response: void };
  calculateSquare: { request: number; response: number };
  broadcastToAll: { request: string; response: boolean };

  // Methods handled by Web Workers or Main Thread
  logMessage: { request: string; response: void };
  getThreadStatus: { request: void; response: string };
} & FlattenedWorkerMethods;

export type RPCRequest<K extends keyof SharedRPCSchema> = SharedRPCSchema[K]['request'];
export type RPCResponse<K extends keyof SharedRPCSchema> = SharedRPCSchema[K]['response'];
