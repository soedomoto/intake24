import type { IDocumentsStore, IIndex, InternalTypedDocument, ISorter, Orama, Results, SearchParamsFullText } from '@orama/orama';
import type { DocumentsStore } from 'node_modules/@orama/orama/dist/esm/components/documents-store';
import type { Index } from 'node_modules/@orama/orama/dist/esm/components/index';
import type { Sorter } from 'node_modules/@orama/orama/dist/esm/components/sorter';
import * as Comlink from 'comlink';
import type { EntityEnum, ModelMetadataSchema, SyncCheckpoint, SyncEntityResponse } from '@intake24/common/types/http/sync';

export type SyncAndPushStatus = 'init' | 'completed' | 'in_progress' | 'failed';

export type SQLiteSyncCheckpoint = {
  entity_name: string;
  last_synced_at: string;
  sync_status: SyncAndPushStatus;
  error_message: string | null;
  pagination_offset: number;
  last_pushed_at: string;
  push_status: SyncAndPushStatus;
  push_pagination_offset: number;
  push_error_message: string | null;
  version: string | undefined;
  updated_at: string;
  created_at: string;
};

type SyncMasterProgressPercentage = {
  percentage: number;
};

type SyncMasterProgressInit = {
  stage: 'init';
};

type SyncMasterProgressEntities = {
  stage: 'entities';
  total: number;
};

type SyncMasterProgressIndex = {
  stage: 'index';
};

type SyncMasterPullEntities = {
  stage: 'pull';
  total: number;
};

type SyncMasterPushEntities = {
  stage: 'push';
  total: number;
};

type SyncMasterProgressComplete = {
  stage: 'complete';
};

export type SyncMasterProgress = SyncMasterProgressPercentage & (SyncMasterProgressInit | SyncMasterProgressEntities | SyncMasterProgressIndex | SyncMasterPullEntities | SyncMasterPushEntities | SyncMasterProgressComplete);

export type SQLiteApis = {
  sqlitePing: () => Promise<boolean>;
  sqliteExecute: (query: string, values?: any[] | Record<string, unknown>) => Promise<any[]>;
};

export type SWApis = {
  sqlite: Comlink.Remote<SQLiteApis>;
  initSQLite: (workerPort: MessagePort) => Promise<void>;
  checkSQLite: (timeout?: number) => Promise<void>;

  syncMaster: (params: { surveySlug: string } & ({ force?: false } | { force: true; timeout?: number }), progressCallback?: (progress: SyncMasterProgress) => Promise<void>) => Promise<void>;

  _pullingData: { surveySlugs: string[]; progressCallback: ((progress: SyncMasterProgress) => Promise<void>) | undefined; timeoutId?: number };
  pullMaster: (params: { surveySlug: string } & ({ force?: false } | { force: true; timeout?: number }), progressCallback?: (progress: SyncMasterProgress) => Promise<void>) => Promise<void>;

  _pushingData: { surveySlugs: string[]; progressCallback: ((progress: SyncMasterProgress) => Promise<void>) | undefined; timeoutId?: number };
  pushMaster: (params: { surveySlug: string } & ({ force?: false } | { force: true; timeout?: number }), progressCallback?: (progress: SyncMasterProgress) => Promise<void>) => Promise<void>;

  _cachingImages: boolean;
  cacheImages: () => Promise<void>;

  _buildingOramaIndex: { surveySlugs: string[]; progressCallback: ((progress: SyncMasterProgress) => Promise<void>) | undefined; timeoutId?: number };
  _oramaIndices: Record<string, Orama<OramaSchema, IIndex<Index>, IDocumentsStore<DocumentsStore>, ISorter<Sorter>, any>>;
  buildOramaIndex: (params: { surveySlug: string } & ({ force?: false } | { force: true; timeout?: number }), progressCallback?: (progress: SyncMasterProgress) => Promise<void>) => Promise<void>;

  searchFood: (params: { surveySlug: string } & SearchParamsFullText<Orama<OramaSchema>, InternalTypedDocument<OramaSchema>>) => Results<InternalTypedDocument<OramaSchema>> | Promise<Results<InternalTypedDocument<OramaSchema>>> | undefined;

  _save: (entity?: ModelMetadataSchema, data?: SyncEntityResponse['data']) => Promise<void>;
  _getLocalRecordUpdatedAt: (tableName: string, primaryKeyValues: Record<string, any>) => Promise<string | null>;
  _shouldApplyServerData: (serverUpdatedAt: string | null, localUpdatedAt: string | null) => boolean;
  _sqliteInitDb: (entities?: ModelMetadataSchema[]) => Promise<void>;
  _createSyncCheckpointsTable: () => Promise<void>;
  _createTables: (entities: ModelMetadataSchema[]) => Promise<void>;
  _generateTableSchemas: (entities: ModelMetadataSchema[]) => Record<string, string>;
  _getLocalChanges: (tableName: string, options: { since: string; countOnly?: boolean; limit?: number; offset?: number }) => Promise<{ count: number; records: any[] }>;
  _getSyncCheckpoints: (entityNames: string[]) => Promise<Record<string, SQLiteSyncCheckpoint | null>>;
  _setSyncCheckpoints: (updates: { entityName: string; checkpoint: Partial<Pick<SyncCheckpoint, 'last_synced_at' | 'sync_status' | 'error_message' | 'pagination_offset' | 'version'>> }[]) => Promise<void>;
  _setPushCheckpoints: (updates: { entityName: EntityEnum; status: Partial<Pick<SyncCheckpoint, 'last_pushed_at' | 'push_status' | 'push_pagination_offset' | 'push_error_message'>> }[]) => Promise<void>;
};

export type OramaSchema = {
  code: 'string';
  name: 'string';
  foodLocal: {
    name: 'string';
    simpleName: 'string';
  };
};

export type SyncProgress = SyncMasterProgress;
