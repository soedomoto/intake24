import type { InternalTypedDocument, Orama, Results, SearchParamsFullText } from '@orama/orama';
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
  syncMaster: (params: { surveySlug: string }, progressCallback?: (progress: SyncMasterProgress) => Promise<void>) => Promise<string>;
  pushMaster: (params: { surveySlug: string }, progressCallback?: (progress: SyncMasterProgress) => Promise<void>) => Promise<string>;
  searchFood: (params: SearchParamsFullText<Orama<OramaSchema>, InternalTypedDocument<OramaSchema>>) => Results<InternalTypedDocument<OramaSchema>> | Promise<Results<InternalTypedDocument<OramaSchema>>> | undefined;
  _save: (entity?: ModelMetadataSchema, data?: SyncEntityResponse['data']) => Promise<void>;
  _getLocalRecordUpdatedAt: (tableName: string, primaryKeyValues: Record<string, any>) => Promise<string | null>;
  _shouldApplyServerData: (serverUpdatedAt: string | null, localUpdatedAt: string | null) => boolean;
  _buildOramaIndex: (params: { surveySlug: string }, progressCallback?: (progress: SyncMasterProgress) => Promise<void>) => Promise<void>;
  _sqliteInitDb: (entities?: ModelMetadataSchema[]) => Promise<void>;
  _createSyncCheckpointsTable: () => Promise<void>;
  _createTables: (entities: ModelMetadataSchema[]) => Promise<void>;
  _generateTableSchemas: (entities: ModelMetadataSchema[]) => Record<string, string>;
  _getLocalChanges: (tableName: string, options: { since: string; countOnly?: boolean; limit?: number; offset?: number }) => Promise<{ count: number; records: any[] }>;
  _getSyncCheckpoints: (entityNames: string[]) => Promise<Record<string, SQLiteSyncCheckpoint | null>>;
  _setSyncCheckpoints: (updates: { entityName: string; checkpoint: Partial<Pick<SyncCheckpoint, 'last_synced_at' | 'sync_status' | 'error_message' | 'pagination_offset' | 'version'>> }[]) => Promise<void>;
  _setSyncCheckpointPushStatuses: (updates: { entityName: EntityEnum; status: Partial<Pick<SyncCheckpoint, 'last_pushed_at' | 'push_status' | 'push_pagination_offset' | 'push_error_message'>> }[]) => Promise<void>;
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
