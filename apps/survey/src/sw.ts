import type { IDocumentsStore, IIndex, ISorter, Orama } from '@orama/orama';
import type { DocumentsStore } from 'node_modules/@orama/orama/dist/esm/components/documents-store';
import type { Index } from 'node_modules/@orama/orama/dist/esm/components/index';
import type { Sorter } from 'node_modules/@orama/orama/dist/esm/components/sorter';
import { create as oramaCreate, insertMultiple as oramaInsertMultiple, load as oramaLoad, save as oramaSave, search as oramaSearch } from '@orama/orama';
import * as Comlink from 'comlink';
import omit from 'lodash/omit';
import { pack, unpack } from 'msgpackr';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { NetworkFirst } from 'workbox-strategies';
import type { EntityEnum, ModelMetadataSchema } from '@intake24/common/types/http/sync';
import type {
  OramaSchema,
  SQLiteApis,
  SQLiteSyncCheckpoint,
  SWApis,
  SyncAndPushStatus,
} from '@intake24/survey/services/sw.service/types';
import { tsRestClient } from '@intake24/survey/services/ts-rest.service';

const CACHE_NAME = 'survey-images-large';
const PLACEHOLDER_IMAGE =
  'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48cmVjdCB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgZmlsbD0iI2VlZSIvPjx0ZXh0IHg9IjUwJSIgeT0iNTAlIiBmb250LXNpemU9IjE0IiBmaWxsPSIjYWFhIiB0ZXh0LWFuY2hvcj0ibWlkZGxlIiBkeT0iLjNlbSI+SW1hZ2UgVW5hdmFpbGFibGU8L3RleHQ+PC9zdmc+';
declare let self: ServiceWorkerGlobalScope;

precacheAndRoute(self.__WB_MANIFEST);
cleanupOutdatedCaches();

registerRoute(
  ({ url }) => url.searchParams.has('X-Amz-Credential'),
  async (handler) => {
    try {
      console.log(`[OVERRIDE] Attempting to fetch S3 image from ${handler.request.url}`);
      const cache = await caches.open(CACHE_NAME);

      try {
        const response = await fetch(handler.request.url);
        const newHeaders = new Headers(response.headers);
        newHeaders.set('Cross-Origin-Resource-Policy', 'cross-origin');

        const cachedResponse = new Response(response.body, {
          status: response.status,
          statusText: response.statusText,
          headers: newHeaders,
        });

        // Cache successful responses
        if (response.ok) {
          await cache.put(handler.request, cachedResponse.clone());
          console.log(
            `[OVERRIDE] Successfully fetched and cached S3 image from ${handler.request.url}`,
          );
          return cachedResponse;
        }

        console.warn(`[OVERRIDE] Network response was not ok: ${response.statusText}`);
      }
      catch (fetchError) {
        console.warn(
          `[OVERRIDE] Network fetch failed for ${handler.request.url}, trying cache:`,
          fetchError,
        );

        // Try offline cache
        const cachedResponse = await cache.match(handler.request);
        if (cachedResponse) {
          console.log(`[OVERRIDE] Using cached version for ${handler.request.url}`);
          return cachedResponse;
        }
      }

      // Fall back to NetworkFirst strategy
      const strategy = new NetworkFirst({
        cacheName: CACHE_NAME,
        networkTimeoutSeconds: 5,
        plugins: [
          new ExpirationPlugin({
            maxEntries: 500000,
            maxAgeSeconds: 60 * 60 * 24 * 90,
          }),
        ],
      });

      return await strategy.handle(handler);
    }
    catch (error) {
      console.warn(`Failed to fetch S3 image from ${handler.request.url}:`, error);
      // Return the placeholder image instead of throwing
      return new Response(
        new Uint8Array(
          atob(PLACEHOLDER_IMAGE.split(',')[1])
            .split('')
            .map(c => c.charCodeAt(0)),
        ),
        {
          headers: { 'Content-Type': 'image/svg+xml' },
        },
      );
    }
  },
);

const entityMetadataMap: Map<string, ModelMetadataSchema> = new Map();

/**
 * Converts schema prefix + table name to SQLite table name format
 * e.g., "Food" + "user_surveys" -> "food_user_surveys"
 */
function buildSqliteTableName(schema: string, tableName: string): string {
  const schemaPrefix = schema.toLowerCase();
  const tableNameLower = tableName.toLowerCase();
  return `${schemaPrefix}_${tableNameLower}`;
}

/**
 * Maps PostgreSQL types to SQLite types
 */
function mapPostgresToSqliteType(pgType: string): string {
  const typeMap: Record<string, string> = {
    // Numeric types
    bigint: 'INTEGER',
    integer: 'INTEGER',
    smallint: 'INTEGER',
    serial: 'INTEGER',
    bigserial: 'INTEGER',
    smallserial: 'INTEGER',
    numeric: 'REAL',
    decimal: 'REAL',
    'double precision': 'REAL',
    double: 'REAL',
    real: 'REAL',
    float: 'REAL',
    float4: 'REAL',
    float8: 'REAL',

    // String types
    'character varying': 'TEXT',
    character: 'TEXT',
    varchar: 'TEXT',
    text: 'TEXT',
    char: 'TEXT',
    string: 'TEXT',

    // Boolean
    boolean: 'INTEGER', // SQLite uses 0/1 for boolean
    bool: 'INTEGER',

    // Date/Time types
    timestamp: 'TEXT',
    'timestamp without time zone': 'TEXT',
    'timestamp with time zone': 'TEXT',
    timestamptz: 'TEXT',
    date: 'TEXT',
    time: 'TEXT',
    'time without time zone': 'TEXT',
    'time with time zone': 'TEXT',
    timetz: 'TEXT',
    dateonly: 'TEXT',

    // JSON types
    json: 'TEXT',
    jsonb: 'TEXT',

    // Binary
    bytea: 'BLOB',
    blob: 'BLOB',

    // UUID
    uuid: 'TEXT',

    // Other
    name: 'TEXT',
    enum: 'TEXT',
  };

  const lowerType = pgType.toLowerCase().trim();

  // Check for exact match
  if (typeMap[lowerType]) {
    return typeMap[lowerType];
  }

  // Check for partial match (e.g., "character varying(255)" -> "character varying")
  const baseType = lowerType.split('(')[0].trim();
  if (typeMap[baseType]) {
    return typeMap[baseType];
  }

  // Default to TEXT if type is not recognized
  console.warn(`Unknown PostgreSQL type: ${pgType}, defaulting to TEXT`);
  return 'TEXT';
}

const provider: SWApis = {
  sqlite: undefined as unknown as Comlink.Remote<SQLiteApis>,
  async initSQLite(workerPort: MessagePort) {
    this.sqlite = Comlink.wrap(workerPort);
    console.log('[SW] SQLite worker initialized and wrapped with Comlink');
  },

  async checkSQLite(timeout = 10000) {
    try {
      await new Promise<void>((resolve, reject) => {
        const checkInterval = setInterval(() => {
          if (this.sqlite) {
            clearInterval(checkInterval);
            resolve();
          }
        }, 100);

        setTimeout(() => {
          clearInterval(checkInterval);
          reject(new Error('API not initialized'));
        }, timeout);
      });

      const isAlive = await Promise.race([
        this.sqlite.sqlitePing(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Ping timeout')), timeout)),
      ]);

      if (!isAlive) {
        throw new Error('Ping returned false');
      }
    }
    catch (error) {
      throw new Error(`[SW] SQLite: ${error}`);
    }
  },

  /**
   * Apply conflict resolution rule:
   * - If server timestamp >= local timestamp: use server data (return true)
   * - If local timestamp > server timestamp: keep local (return false, skip upsert)
   */
  _shouldApplyServerData(serverUpdatedAt, localUpdatedAt) {
    // No local record = apply server data
    if (localUpdatedAt === null) {
      return true;
    }

    // No server timestamp = apply server data (error case, but be permissive)
    if (serverUpdatedAt === null) {
      return true;
    }

    // Both timestamps exist: compare them
    const serverTime = new Date(serverUpdatedAt).getTime();
    const localTime = new Date(localUpdatedAt).getTime();

    // Server wins if equal or newer
    return serverTime >= localTime;
  },

  /**
   * Get local record's updated_at timestamp for conflict detection
   * Returns null if record doesn't exist locally
   */
  async _getLocalRecordUpdatedAt(tableName, primaryKeyValues) {
    try {
      const pkColumns = Object.keys(primaryKeyValues);
      const whereClause = pkColumns.map(col => `[${col}] = ?`).join(' AND ');
      const values = Object.values(primaryKeyValues);

      const result = await this.sqlite.sqliteExecute(
        `SELECT [updated_at] FROM [${tableName}] WHERE ${whereClause}`,
        values,
      );

      if (!result || result.length === 0) {
        return null;
      }

      return result[0].updated_at || null;
    }
    catch (error) {
      console.warn(`Warning fetching local updated_at from ${tableName}:`, error);
      return null;
    }
  },

  async _save(entity, records) {
    if (!entity || !records) {
      console.warn('No entity or records provided for saving to SQLite');
      return;
    }

    if (!records || records.length === 0) {
      return;
    }

    const { schema, tableName, columns } = entity;
    const sqliteTableName = buildSqliteTableName(schema, tableName);

    // Create mapping from fieldName to columnName
    const fieldToColumn = new Map(columns.map(col => [col.fieldName, col.columnName]));

    try {
      // Find primary key columns
      const primaryKeyColumns = columns
        .filter(col => col.primaryKey)
        .map(col => col.columnName);

      // Group unique columns by constraint name for composite uniques
      const uniqueConstraintGroups = new Map<string, string[]>();
      const singleUniqueColumns: string[] = [];

      for (const column of columns) {
        if ((column as any).unique && !column.primaryKey) {
          const uniqueValue = (column as any).unique;
          if (typeof uniqueValue === 'string') {
            // Named composite unique constraint
            if (!uniqueConstraintGroups.has(uniqueValue)) {
              uniqueConstraintGroups.set(uniqueValue, []);
            }
            uniqueConstraintGroups.get(uniqueValue)!.push(column.columnName);
          }
          else if (uniqueValue === true) {
            // Single column unique
            singleUniqueColumns.push(column.columnName);
          }
        }
      }

      // Determine conflict columns - prefer composite unique constraints (most specific), then primary key, then single uniques
      let conflictColumns: string[] = [];
      if (uniqueConstraintGroups.size > 0) {
        // Use the first composite unique constraint - more meaningful for upserts than surrogate keys
        const firstGroup = uniqueConstraintGroups.values().next().value;
        if (firstGroup) {
          // Sort columns consistently to match the table schema column order
          conflictColumns = firstGroup.sort();
        }
      }
      else if (primaryKeyColumns.length > 0) {
        conflictColumns = primaryKeyColumns.sort();
      }
      else if (singleUniqueColumns.length > 0) {
        conflictColumns = singleUniqueColumns.sort();
      }

      if (conflictColumns.length === 0) {
        console.warn(
          `No primary key or unique constraint found for ${sqliteTableName}, skipping batch insert`,
        );
        return;
      }

      // Apply conflict detection: filter records based on timestamp comparison
      const recordsToUpsert: any[] = [];
      const skippedRecords: { record: any; reason: string }[] = [];

      for (const record of records) {
        // Extract primary key values from record for conflict checking
        const primaryKeyValues: Record<string, any> = {};
        for (const pkCol of conflictColumns) {
          // Find the field name that maps to this column
          const fieldName = Array.from(fieldToColumn.entries()).find(
            ([_, colName]) => colName === pkCol,
          )?.[0];

          if (fieldName) {
            const value = (record as any)[fieldName];
            if (value !== undefined) {
              primaryKeyValues[pkCol] = value;
            }
          }
        }

        // Get server timestamp from record
        const serverUpdatedAt = (record as any).updated_at || null;

        // Only check conflicts if we have primary key values and updated_at
        if (Object.keys(primaryKeyValues).length > 0 && serverUpdatedAt) {
          const localUpdatedAt = await this._getLocalRecordUpdatedAt(
            sqliteTableName,
            primaryKeyValues,
          );

          if (!this._shouldApplyServerData(serverUpdatedAt, localUpdatedAt)) {
            // Local data is newer, skip this record
            skippedRecords.push({
              record,
              reason: `Local version (${localUpdatedAt}) is newer than server (${serverUpdatedAt})`,
            });
            continue;
          }
        }

        recordsToUpsert.push(record);
      }

      if (skippedRecords.length > 0) {
        console.log(
          `⊘ Skipped ${skippedRecords.length} records in ${sqliteTableName} due to local versions being newer`,
        );
        skippedRecords.slice(0, 5).forEach(({ record, reason }) => {
          console.debug(`  - ${JSON.stringify(record)}: ${reason}`);
        });
      }

      if (recordsToUpsert.length === 0) {
        console.log(`✓ All records for ${sqliteTableName} skipped (local versions are current)`);
        return;
      }

      // Transform records and collect all column names used
      const allColumnNames = new Set<string>();
      const transformedRecords: Record<string, any>[] = [];

      for (const record of recordsToUpsert) {
        const transformedRecord: Record<string, any> = {};

        for (const [fieldName, columnName] of fieldToColumn.entries()) {
          const value = (record as any)[fieldName];

          // Skip null/undefined values
          if (value === null || value === undefined) {
            continue;
          }

          // Transform value based on type
          let transformedValue = value;
          if (value instanceof Date) {
            transformedValue = value.toISOString();
          }
          else if (typeof value === 'boolean') {
            transformedValue = value ? 1 : 0;
          }
          else if (typeof value === 'object') {
            transformedValue = JSON.stringify(value);
          }

          transformedRecord[columnName] = transformedValue;
          allColumnNames.add(columnName);
        }

        if (Object.keys(transformedRecord).length === 0) {
          console.warn(`Skipping record with no valid columns in ${sqliteTableName}`);
          continue;
        }

        transformedRecords.push(transformedRecord);
      }

      if (transformedRecords.length === 0) {
        return;
      }

      // Build multi-insert with ON CONFLICT DO UPDATE
      const columnsList = Array.from(allColumnNames).sort();
      const columnNamesStr = columnsList.map(c => `[${c}]`).join(', ');

      // Build values placeholders and collect all values
      const allValues: any[] = [];
      const valuePlaceholders = transformedRecords
        .map((record) => {
          const placeholders: string[] = [];
          for (const colName of columnsList) {
            const value = record[colName];
            if (value !== undefined) {
              placeholders.push('?');
              allValues.push(value);
            }
            else {
              placeholders.push('NULL');
            }
          }
          return `(${placeholders.join(', ')})`;
        })
        .join(',\n    ');

      // Build ON CONFLICT clause
      const conflictColumnsList = conflictColumns.map(c => `[${c}]`).join(', ');
      const updateSetClauses = columnsList
        .filter(c => !conflictColumns.includes(c))
        .map(c => `[${c}] = excluded.[${c}]`)
        .join(', ');

      const upsertSql = `INSERT INTO [${sqliteTableName}] (${columnNamesStr})
    VALUES
    ${valuePlaceholders}
    ON CONFLICT(${conflictColumnsList}) DO UPDATE SET
    ${updateSetClauses}`;

      console.log(
        `Upserting ${transformedRecords.length} records into ${sqliteTableName} with SQL:\n${upsertSql}\nValues:`,
        allValues,
      );

      await this.sqlite.sqliteExecute(upsertSql, allValues);

      console.log(
        `✓ Upserted ${recordsToUpsert.length} records in ${sqliteTableName}${skippedRecords.length > 0 ? ` (${skippedRecords.length} skipped)` : ''}`,
      );
    }
    catch (error) {
      console.error(`Error inserting records into ${sqliteTableName}:`, error);
      throw error;
    }
  },

  /**
   * Create sync_checkpoints table for tracking resumable sync state
   * This table is NOT synced to server (local-only metadata)
   * Extended with push fields for bidirectional sync (Phase 4)
   */
  async _createSyncCheckpointsTable() {
    try {
      const createCheckpointTableSql = `
        CREATE TABLE IF NOT EXISTS [sync_checkpoints] (
          [entity_name] TEXT PRIMARY KEY,
          [last_synced_at] TEXT NOT NULL,
          [sync_status] TEXT NOT NULL DEFAULT 'init',
          [error_message] TEXT,
          [pagination_offset] INTEGER DEFAULT 0,
          [last_pushed_at] TEXT NOT NULL DEFAULT '1970-01-01T00:00:00Z',
          [push_status] TEXT NOT NULL DEFAULT 'completed',
          [push_pagination_offset] INTEGER DEFAULT 0,
          [push_error_message] TEXT,
          [version] TEXT,
          [updated_at] TEXT NOT NULL,
          [created_at] TEXT NOT NULL
        )
      `;

      await this.sqlite.sqliteExecute(createCheckpointTableSql);
      console.log('✓ Sync checkpoints table created');
    }
    catch (error) {
      console.warn('Warning creating sync_checkpoints table:', error);
    }
  },

  /**
   * Generates CREATE TABLE SQL statements from ModelMetadataSchema entities
   */
  _generateTableSchemas(entities) {
    const tableSchemas: Record<string, string> = {};

    for (const entity of entities) {
      const { schema, tableName, columns } = entity;
      const sqliteTableName = buildSqliteTableName(schema, tableName);
      const columnDefs: string[] = [];
      const primaryKeys: string[] = [];

      // Group columns by unique constraint name for composite unique constraints
      const uniqueConstraintGroups = new Map<string, string[]>();
      const singleUniqueColumns = new Set<string>();

      for (const column of columns) {
        if ((column as any).unique && !column.primaryKey) {
          const uniqueValue = (column as any).unique;
          // If unique is boolean true, it's a single column unique
          // If unique is a string, it's a named composite constraint
          if (typeof uniqueValue === 'string') {
            if (!uniqueConstraintGroups.has(uniqueValue)) {
              uniqueConstraintGroups.set(uniqueValue, []);
            }
            uniqueConstraintGroups.get(uniqueValue)!.push(column.columnName);
          }
          else if (uniqueValue === true) {
            singleUniqueColumns.add(column.columnName);
          }
        }
      }

      // Build column definitions
      for (const column of columns) {
        const { columnName, type, primaryKey, allowNull } = column;
        const sqliteType = mapPostgresToSqliteType(type);

        let def = `[${columnName}] ${sqliteType}`;

        // Handle NOT NULL constraint
        if (!allowNull) {
          def += ' NOT NULL';
        }

        // Handle UNIQUE constraint only for single-column uniques
        if (singleUniqueColumns.has(columnName)) {
          def += ' UNIQUE';
        }

        // Track primary keys for later
        if (primaryKey) {
          primaryKeys.push(columnName);
        }

        columnDefs.push(def);
      }

      // Add PRIMARY KEY constraint
      if (primaryKeys.length > 0) {
        if (primaryKeys.length === 1) {
          // Single primary key - already added to the column definition
          // Find and update the column definition
          const pkColName = primaryKeys[0];
          const pkColIndex = columnDefs.findIndex(def => def.startsWith(`[${pkColName}]`));
          if (pkColIndex >= 0) {
            columnDefs[pkColIndex] += ' PRIMARY KEY';
          }
        }
        else {
          // Composite primary key
          columnDefs.push(`PRIMARY KEY (${primaryKeys.join(', ')})`);
        }
      }

      // Add composite unique constraints
      for (const [, cols] of uniqueConstraintGroups.entries()) {
        // Sort columns for consistent constraint ordering
        const sortedCols = cols.sort();
        if (sortedCols.length > 1) {
          columnDefs.push(`UNIQUE (${sortedCols.map(c => `[${c}]`).join(', ')})`);
        }
        else if (sortedCols.length === 1) {
          // Single column with named unique constraint - treat as single unique
          const colName = sortedCols[0];
          const colIndex = columnDefs.findIndex(def => def.startsWith(`[${colName}]`));
          if (colIndex >= 0 && !columnDefs[colIndex].includes('UNIQUE')) {
            columnDefs[colIndex] += ' UNIQUE';
          }
        }
      }

      tableSchemas[sqliteTableName] = `
      CREATE TABLE IF NOT EXISTS [${sqliteTableName}] (
        ${columnDefs.join(',\n      ')}
      )
    `;
    }

    return tableSchemas;
  },

  async _createTables(entities) {
    try {
      try {
        const sqls: string[] = [];
        for (const [_, createTableSql] of Object.entries(this._generateTableSchemas(entities))) {
          sqls.push(createTableSql);
        }

        try {
          await this.sqlite.sqliteExecute(`BEGIN;\n\n ${sqls.join(';\n\n')};\n\nCOMMIT;`);
        }
        catch (err) {
          void err;
          await this.sqlite.sqliteExecute(`ROLLBACK;`);
        }

        console.log('✓ All tables initialized');
      }
      catch (error) {
        console.warn(`Warning creating tables:`, error);
      }
    }
    catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  },

  async _sqliteInitDb(entities) {
    try {
      // Create sync checkpoints table (always)
      await this._createSyncCheckpointsTable();

      // Create all tables if entities provided
      if (entities && entities.length > 0) {
        // Populate entity metadata map for local change tracking
        entityMetadataMap.clear();
        for (const entity of entities) {
          entityMetadataMap.set(`${entity.schema}${entity.modelName}`, entity);
        }

        await this._createTables(entities);
      }
      else {
        console.warn('No entities provided for table creation');
      }
    }
    catch (err) {
      console.error('Failed to initialize SQLite:', err);
      throw err;
    }
  },

  /**
   * Retrieve local records modified since a given timestamp (for push sync)
   * Detects operation type based on timestamps:
   * - 'create': created_at ≈ updated_at (within 1 second)
   * - 'update': updated_at > created_at
   * - 'delete': deleted_at is set
   *
   * Gracefully handles tables without timestamp columns by returning empty array
   */
  async _getLocalChanges(entityName, { since, countOnly = false, limit, offset }) {
    try {
      await this.checkSQLite();

      if (!offset) {
        offset = 0;
      }

      const entity = entityMetadataMap.get(entityName);
      if (!entity) {
        // System entities or non-synced entities - skip them
        console.log(`Entity ${entityName} not in sync metadata - skipping push for this entity`);
        return { count: 0, records: [] };
      }
      const tableName = buildSqliteTableName(entity.schema, entity.tableName);

      // Try to query with both timestamp columns first
      let rowCount: number = 0;
      let records: any[] = [];

      try {
        const [count]: { count: number }[] = await this.sqlite.sqliteExecute(
          `SELECT COUNT(*) as count FROM [${tableName}]
           WHERE [updated_at] > ?1 OR [created_at] > ?1`,
          [since],
        );
        rowCount = count?.count || 0;

        if (!limit) {
          limit = count?.count || 1000;
        }

        if (!countOnly) {
          records = await this.sqlite.sqliteExecute(
            `SELECT * FROM [${tableName}]
            WHERE [updated_at] > ?1 OR [created_at] > ?1
            ORDER BY [updated_at] ASC
            LIMIT ?2 OFFSET ?3`,
            [since, limit, offset],
          );
        }
      }
      catch (err) {
        void err; // Consume error - if both columns don't exist, try with just updated_at
        try {
          const [count]: { count: number }[] = await this.sqlite.sqliteExecute(
            `SELECT COUNT(*) as count FROM [${tableName}]
             WHERE [updated_at] > ?1`,
            [since],
          );
          rowCount = count?.count || 0;

          if (!limit) {
            limit = count?.count || 1000;
          }

          if (!countOnly) {
            records = await this.sqlite.sqliteExecute(
              `SELECT * FROM [${tableName}]
              WHERE [updated_at] > ?1
              ORDER BY [updated_at] ASC
              LIMIT ?2 OFFSET ?3`,
              [since, limit, offset],
            );
          }
        }
        catch (err2) {
          void err2; // Consume error - if updated_at doesn't exist either, try with created_at
          try {
            const [count]: { count: number }[] = await this.sqlite.sqliteExecute(
              `SELECT COUNT(*) as count FROM [${tableName}]
               WHERE [created_at] > ?1`,
              [since],
            );
            rowCount = count?.count || 0;

            if (!limit) {
              limit = count?.count || 1000;
            }

            if (!countOnly) {
              records = await this.sqlite.sqliteExecute(
                `SELECT * FROM [${tableName}]
                WHERE [created_at] > ?1
                ORDER BY [created_at] ASC
                LIMIT ?2 OFFSET ?3`,
                [since, limit, offset],
              );
            }
          }
          catch (err3) {
            void err3; // Consume error - No timestamp columns at all - skip this table
            console.log(
              `Table ${tableName} has no timestamp columns - skipping change detection`,
            );
            return { count: 0, records: [] };
          }
        }
      }

      // Add operation field based on timestamps
      return {
        count: rowCount,
        records: (records || []).map((record: any) => {
          const sinceTime = new Date(since).getTime();
          const createdTime = new Date(record.created_at || 0).getTime();
          const updatedTime = new Date(record.updated_at || 0).getTime();
          const deletedTime = new Date(record.deleted_at || 0).getTime();

          // Detect operation type
          if (deletedTime > sinceTime) {
            return { ...record, operation: 'delete' };
          }
          else if (createdTime > sinceTime) {
            return { ...record, operation: 'create' };
          }
          else if (updatedTime > sinceTime) {
            return { ...record, operation: 'update' };
          }

          return record;
        }),
      };
    }
    catch (error) {
      console.error(`Error retrieving local changes from ${entityName}:`, error);
      return { count: 0, records: [] };
    }
  },

  /**
   * Get sync checkpoints for multiple entities
   */
  async _getSyncCheckpoints(entityNames) {
    try {
      if (entityNames.length === 0) {
        return {};
      }

      const placeholders = entityNames.map(() => '?').join(',');
      const results: SQLiteSyncCheckpoint[] = await this.sqlite.sqliteExecute(
        `SELECT * FROM [sync_checkpoints] WHERE [entity_name] IN (${placeholders})`,
        entityNames,
      );

      const checkpoints: Record<string, SQLiteSyncCheckpoint | null> = {};

      for (const entityName of entityNames) {
        const checkpoint = results?.find(cp => cp.entity_name === entityName) || null;
        checkpoints[entityName] = checkpoint;
      }

      return checkpoints;
    }
    catch (error) {
      console.error(`Error fetching sync checkpoints:`, error);
      throw error;
    }
  },

  /**
   * Set or update sync checkpoints for multiple entities
   */
  async _setSyncCheckpoints(updates) {
    try {
      if (updates.length === 0) {
        return;
      }

      const now = new Date().toISOString();

      for (const { entityName, checkpoint } of updates) {
        // Build update fields
        const updateFields: string[] = [];
        const values: any[] = [];

        if (checkpoint.last_synced_at !== undefined) {
          updateFields.push(`[last_synced_at] = ?`);
          values.push(checkpoint.last_synced_at);
        }
        if (checkpoint.sync_status !== undefined) {
          updateFields.push(`[sync_status] = ?`);
          values.push(checkpoint.sync_status);
        }
        if (checkpoint.error_message !== undefined) {
          updateFields.push(`[error_message] = ?`);
          values.push(checkpoint.error_message);
        }
        if (checkpoint.pagination_offset !== undefined) {
          updateFields.push(`[pagination_offset] = ?`);
          values.push(checkpoint.pagination_offset);
        }
        if (checkpoint.version !== undefined) {
          updateFields.push(`[version] = ?`);
          values.push(checkpoint.version);
        }

        // Always update updated_at
        updateFields.push(`[updated_at] = ?`);
        values.push(now);

        // Use UPSERT (INSERT ON CONFLICT DO UPDATE) to handle both insert and update cases
        const upsertSql = `INSERT INTO [sync_checkpoints]
          ([entity_name], [last_synced_at], [sync_status], [error_message], [pagination_offset], [version], [updated_at], [created_at])
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT([entity_name]) DO UPDATE SET
          ${updateFields.join(', ')}`;

        const upsertValues = [
          entityName,
          checkpoint.last_synced_at || now,
          checkpoint.sync_status || 'init',
          checkpoint.error_message || null,
          checkpoint.pagination_offset || 0,
          checkpoint.version || null,
          now,
          now,
          ...values,
        ];

        await this.sqlite.sqliteExecute(upsertSql, upsertValues);
        console.log(`✓ Checkpoint saved for ${entityName}`);
      }
    }
    catch (error) {
      console.error(`Error setting sync checkpoints:`, error);
      throw error;
    }
  },

  /**
   * Set or update push status for multiple entities
   */
  async _setPushCheckpoints(updates) {
    try {
      if (updates.length === 0) {
        return;
      }

      const now = new Date().toISOString();

      for (const { entityName, status } of updates) {
        // Build update fields
        const updateFields: string[] = [];
        const values: any[] = [];

        if (status.last_pushed_at !== undefined) {
          updateFields.push(`[last_pushed_at] = ?`);
          values.push(status.last_pushed_at);
        }
        if (status.push_status !== undefined) {
          updateFields.push(`[push_status] = ?`);
          values.push(status.push_status);
        }
        if (status.push_error_message !== undefined) {
          updateFields.push(`[push_error_message] = ?`);
          values.push(status.push_error_message);
        }
        if (status.push_pagination_offset !== undefined) {
          updateFields.push(`[push_pagination_offset] = ?`);
          values.push(status.push_pagination_offset);
        }

        // Always update updated_at
        updateFields.push(`[updated_at] = ?`);
        values.push(now);

        // Use UPSERT (INSERT ON CONFLICT DO UPDATE) to handle both insert and update cases
        const upsertSql = `INSERT INTO [sync_checkpoints]
          ([entity_name], [last_synced_at], [sync_status], [error_message], [pagination_offset], [last_pushed_at], [push_status], [push_pagination_offset], [push_error_message], [version], [updated_at], [created_at])
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT([entity_name]) DO UPDATE SET
          ${updateFields.join(', ')}`;

        const upsertValues = [
          entityName,
          now,
          'completed',
          null,
          0,
          status.last_pushed_at || '1970-01-01T00:00:00Z',
          status.push_status || 'completed',
          status.push_pagination_offset || 0,
          status.push_error_message || null,
          null,
          now,
          now,
          ...values,
        ];

        await this.sqlite.sqliteExecute(upsertSql, upsertValues);
        console.log(`✓ Push status saved for ${entityName}`);
      }
    }
    catch (error) {
      console.error(`Error setting push statuses:`, error);
      throw error;
    }
  },

  async syncMaster(params, progressCallback) {
    await this.pullMaster(params, progressCallback);
    await this.pushMaster(params, progressCallback).then(async () => {
      await this.buildOramaIndex(params, progressCallback);
      await this.cacheImages();
    });
  },

  _pullingData: {
    surveySlugs: [],
    async progressCallback(progress) {
      console.error('Unimplemented progress callback:', progress);
    },
  },
  async pullMaster(_params, _progressCallback) {
    await this.checkSQLite();

    if (_progressCallback) {
      this._pullingData.progressCallback = _progressCallback;
    }

    if (_params.force && this._pullingData.timeoutId) {
      clearTimeout(this._pullingData.timeoutId);
    }

    if (_params.surveySlug) {
      if (!this._pullingData.surveySlugs.includes(_params.surveySlug)) {
        this._pullingData.surveySlugs.push(_params.surveySlug);
      }
      else if (!_params.force) {
        console.log(
          `[SW][Pull] Survey ${_params.surveySlug} already synced in this session, skipping...`,
        );
        return;
      }
    }

    for (const surveySlug of this._pullingData.surveySlugs) {
      const params = { surveySlug };
      const pullProgress = { current: 0, total: 0 };

      try {
        console.log('[SW][Pull] Syncing master data for survey:', params.surveySlug);
        await this._pullingData.progressCallback?.({ stage: 'pull', total: 0, percentage: 0 });

        const limit = 1000;

        const entitiesResp = await tsRestClient.sync.entities();
        if (entitiesResp.status !== 200) {
          console.error('[SW][Pull] Failed to fetch entities list');
          throw new Error('Failed to fetch entities');
        }

        // Initialize database with all entity schemas
        await this._sqliteInitDb(entitiesResp.body);

        await this._pullingData.progressCallback?.({
          stage: 'pull',
          total: entitiesResp.body.length,
          percentage: 0,
        });

        const checkpoints = await this._getSyncCheckpoints(
          entitiesResp.body.map(entity => `${entity.schema}${entity.modelName}` as EntityEnum),
        );

        const entityCheckpoints = Object.entries(checkpoints).reduce(
          (acc, [entityName, checkpoint]) => ({
            ...acc,
            [entityName]: {
              entityName,
              entity:
                entitiesResp.body.find(e => `${e.schema}${e.modelName}` === entityName) || null,
              checkpoint,
              // lastSyncedAt: new Date(new Date(checkpoint?.last_synced_at || 10000).getTime() - 10000),
              lastSyncedAt: new Date(checkpoint?.last_synced_at || 0),
            },
          }),
          {} as Record<
            EntityEnum,
            {
              entityName: EntityEnum;
              entity: ModelMetadataSchema | null;
              checkpoint: SQLiteSyncCheckpoint | null;
              lastSyncedAt: Date;
            }
          >,
        );

        const checkDataResp = await tsRestClient.sync.checkData({
          body: Object.values(entityCheckpoints).map(({ entityName, lastSyncedAt }) => ({
            entity: entityName,
            since: lastSyncedAt,
          })),
        });

        if (checkDataResp.status !== 200) {
          console.error('[SW][Pull] Failed to check for data changes');
          throw new Error('Failed to check data');
        }

        const entityEstimates = await Promise.all(
          checkDataResp.body.entities.map(async (entityName) => {
            const data = entityCheckpoints[entityName];
            if (!data) {
              return { entityName, total: 0 };
            }

            const { lastSyncedAt } = data;

            const firstPageResp = await tsRestClient.sync.entity({
              params: { entity: entityName },
              body: {
                surveySlug: params.surveySlug,
                pagination: { offset: 0, limit },
                since: lastSyncedAt,
              },
            });

            if (firstPageResp.status === 200) {
              return {
                entityName,
                offset: firstPageResp.body.meta.pagination.offset,
                limit: firstPageResp.body.meta.pagination.limit,
                total: firstPageResp.body.meta.pagination.total,
                firstPageResp,
              };
            }

            return { entityName, total: 0 };
          }),
        );

        pullProgress.total = entityEstimates.reduce((sum, e) => sum + e.total, 0);
        await this._pullingData.progressCallback?.({
          stage: 'pull',
          total: pullProgress.total,
          percentage: 0,
        });

        // Fetch all pages for each changed entity
        for (const estimate of entityEstimates) {
          const { entityName, total, limit, firstPageResp } = estimate;
          const data = entityCheckpoints[entityName];
          if (!data || !firstPageResp) {
            continue;
          }

          const { entity, lastSyncedAt } = data;
          if (!entity) {
            continue;
          }

          const totalPages = Math.ceil(total / limit);
          let finalLastSyncedAt = new Date(lastSyncedAt.getTime());

          try {
            // Save first page (already fetched)
            if (firstPageResp.body.data?.length > 0) {
              await this._save(entity, firstPageResp.body.data);
              pullProgress.current += firstPageResp.body.data.length;

              finalLastSyncedAt = new Date(
                firstPageResp.body.data.reduce((max, record: any) => {
                  const updatedAt = record?.updatedAt || record?.updated_at;
                  if (!updatedAt) {
                    return max;
                  }
                  const updatedTime = new Date(updatedAt).getTime();
                  return updatedTime > max ? updatedTime : max;
                }, finalLastSyncedAt.getTime()),
              );

              // Mark entity as in_progress with actual last_synced_at value
              await this._setSyncCheckpoints([
                {
                  entityName: entityName as EntityEnum,
                  checkpoint: {
                    sync_status: 'in_progress' as SyncAndPushStatus,
                    last_synced_at: lastSyncedAt.toISOString(),
                    pagination_offset: 0,
                  },
                },
              ]);

              if (pullProgress.total > 0) {
                await this._pullingData.progressCallback?.({
                  stage: 'pull',
                  total: pullProgress.total,
                  percentage: Math.round((pullProgress.current / pullProgress.total) * 100),
                });
              }
            }

            // Fetch remaining pages
            for (let page = 1; page < totalPages; page++) {
              const pageResp = await tsRestClient.sync.entity({
                params: { entity: entityName },
                body: {
                  surveySlug: params.surveySlug,
                  pagination: { offset: page * limit, limit },
                  since: lastSyncedAt,
                },
              });

              if (pageResp.status === 200) {
                if (pageResp.body.data?.length > 0) {
                  await this._save(entity, pageResp.body.data);
                  pullProgress.current += pageResp.body.data.length;

                  finalLastSyncedAt = new Date(
                    pageResp.body.data.reduce((max, record: any) => {
                      const updatedAt = record?.updatedAt || record?.updated_at;
                      if (!updatedAt) {
                        return max;
                      }
                      const updatedTime = new Date(updatedAt).getTime();
                      return updatedTime > max ? updatedTime : max;
                    }, finalLastSyncedAt.getTime()),
                  );

                  // Update pagination offset and last_synced_at in checkpoint in case of interruption
                  await this._setSyncCheckpoints([
                    {
                      entityName: entityName as EntityEnum,
                      checkpoint: {
                        pagination_offset: page + 1,
                        last_synced_at: lastSyncedAt.toISOString(),
                      },
                    },
                  ]);
                }
                else {
                  // Update pagination offset even if no data in this page
                  await this._setSyncCheckpoints([
                    {
                      entityName: entityName as EntityEnum,
                      checkpoint: {
                        pagination_offset: page + 1,
                      },
                    },
                  ]);
                }

                if (pullProgress.total > 0) {
                  await this._pullingData.progressCallback?.({
                    stage: 'pull',
                    total: pullProgress.total,
                    percentage: Math.round((pullProgress.current / pullProgress.total) * 100),
                  });
                }
              }
              else {
                throw new Error(`Failed to fetch page ${page} for ${entityName}`);
              }
            }

            // ===== PHASE 3: COMMIT (Update checkpoint after successful sync) =====
            await this._setSyncCheckpoints([
              {
                entityName: entityName as EntityEnum,
                checkpoint: {
                  last_synced_at: finalLastSyncedAt.toISOString(),
                  sync_status: 'completed',
                  pagination_offset: 0,
                  error_message: null,
                },
              },
            ]);

            console.log(`[SW][Pull] ✓ Completed sync for ${entityName}`);
          }
          catch (error) {
            // Mark checkpoint as failed with error message
            const errorMessage = error instanceof Error ? error.message : String(error);
            await this._setSyncCheckpoints([
              {
                entityName: entityName as EntityEnum,
                checkpoint: {
                  sync_status: 'failed',
                  error_message: errorMessage,
                },
              },
            ]);

            console.error(`[SW][Pull] ✗ Failed to sync ${entityName}:`, error);
          }
        }
      }
      catch (error) {
        console.error('[SW][Pull] Error during syncMaster:', error);
      }
      finally {
        await this._pullingData.progressCallback?.({ stage: 'complete', percentage: 100 });
      }
    }

    let waitTime = 15 * 60 * 1000; // 15 minutes
    if (_params.force === true && _params.timeout) {
      waitTime = _params.timeout;
    }

    console.log(`[SW][Pull] Scheduling next pull in ${waitTime / 1000} seconds...`);

    this._pullingData.timeoutId = setTimeout(() => {
      void this.pullMaster({ ..._params, surveySlug: '' }, this._pullingData.progressCallback);
    }, waitTime) as unknown as number;
  },

  _oramaIndices: {} as Record<string, Orama<OramaSchema, IIndex<Index>, IDocumentsStore<DocumentsStore>, ISorter<Sorter>, any>>,
  _buildingOramaIndex: {
    surveySlugs: [],
    async progressCallback(progress) {
      console.error('Unimplemented progress callback for Orama index build:', progress);
    },
  },
  async buildOramaIndex(_params, _progressCallback) {
    await this.checkSQLite();
    const root = await navigator.storage.getDirectory();

    if (_progressCallback) {
      this._buildingOramaIndex.progressCallback = _progressCallback;
    }

    if (_params.surveySlug) {
      if (!this._buildingOramaIndex.surveySlugs.includes(_params.surveySlug)) {
        this._buildingOramaIndex.surveySlugs.push(_params.surveySlug);
      }
      else if (!_params.force) {
        console.log(
          `[SW][Index] Survey ${_params.surveySlug} already indexed in this session, skipping...`,
        );
        return;
      }
    }

    await _progressCallback?.({ stage: 'index', percentage: 50 });

    for (const surveySlug of this._buildingOramaIndex.surveySlugs) {
      const params = { surveySlug };

      if (!this._oramaIndices[params.surveySlug] || _params.force) {
        this._oramaIndices[params.surveySlug] = oramaCreate({
          schema: {
            code: 'string',
            name: 'string',
            foodLocal: {
              name: 'string',
              simpleName: 'string',
            },
          },
          plugins: [
            // pluginQPS(),
            // pluginPT15(),
          ],
        });
      }

      console.log(`Building Orama index for survey "${params.surveySlug}"...`);

      const locales = await this.sqlite.sqliteExecute(
        `select code as localeId from
      system_locales l inner join system_surveys s on s.locale_id = l.id
      where s.slug = ?;`,
        [params.surveySlug],
      );

      console.log(`Locales for survey "${params.surveySlug}":`, locales);

      const [{ localeId }] = locales as { localeId: string }[];

      const [{ updatedAt }] = await this.sqlite.sqliteExecute(
        `SELECT MAX(f.updated_at) AS "updatedAt"
      FROM food_food_locals fl
      left join food_foods f on f.code  = fl.food_code
      WHERE fl.locale_id = ?;`,
        [localeId],
      );

      try {
        if (_params.force) {
          throw new Error('Force rebuild requested');
        }

        const fileHandle = await root.getFileHandle(
          `orama_index_${params.surveySlug}_${updatedAt}.bin`,
          { create: false },
        );
        const file = await fileHandle.getFile();
        const buffer = await file.arrayBuffer();
        const data = unpack(new Uint8Array(buffer));
        oramaLoad(this._oramaIndices[params.surveySlug], data);

        console.log(`Orama index loaded from cache for survey "${params.surveySlug}"`);
        await _progressCallback?.({ stage: 'index', percentage: 100 });
      }
      catch (err) {
        console.error('Error loading Orama index:', err);

        const rows = await this.sqlite.sqliteExecute(
          `SELECT
          COALESCE(fl.name, '') as "food_local.name",
          COALESCE(fl.simple_name, '') as "food_local.simple_name",
          COALESCE(f.code, '') AS "code",
          COALESCE(f."name", '') AS "name",
          f.updated_at AS "updatedAt"
        FROM food_food_locals fl
        left join food_foods f on f.code  = fl.food_code
        WHERE fl.locale_id = ?
        order by fl.name ASC;`,
          [localeId],
        );

        const indexRows = rows.map(r => omit(r, 'updatedAt'));

        oramaInsertMultiple(this._oramaIndices[params.surveySlug], indexRows);
        console.log(
          `Orama index built with "${indexRows.length} documents" for survey "${params.surveySlug}"`,
        );

        const lastUpdated = rows
          .map(r => r?.updatedAt)
          .sort()
          .reverse()[0];
        const binary = pack(oramaSave(this._oramaIndices[params.surveySlug]));

        const fileHandle = await root.getFileHandle(
          `orama_index_${params.surveySlug}_${lastUpdated}.bin`,
          { create: true },
        );
        const writable = await fileHandle.createWritable();
        await writable.write(new Uint8Array(binary));
        await writable.close();
      }
    }

    await _progressCallback?.({ stage: 'complete', percentage: 100 });
  },

  _cachingImages: false,
  async cacheImages() {
    try {
      console.log('[SW][Cache] Caching processed food images...');

      if (this._cachingImages) {
        console.log('[SW][Cache] Image caching already in progress, skipping...');
        return;
      }

      this._cachingImages = true;

      await this.checkSQLite();
      const cache = await caches.open(CACHE_NAME);

      const limit = 50;
      let offset = 0;
      while (true) {
        const rows = await this.sqlite.sqliteExecute(`SELECT path FROM [food_processed_images] ORDER BY updated_at desc LIMIT ${limit} OFFSET ${offset}`);
        if (rows.length === 0) {
          break;
        }

        await Promise.all(rows.map(async (row: { path: string }) => {
          const url = new URL(row.path);
          const xAmzDate = url.searchParams.get('X-Amz-Date'); // ISO string
          const xAmzExpires = url.searchParams.get('X-Amz-Expires'); // seconds string

          if (!xAmzDate || !xAmzExpires) {
            console.log(`[SW][Cache] Skipping caching for ${row.path} - missing required query parameters`);
            return;
          }

          const expiryTime = new Date(new Date(xAmzDate.replace(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})Z$/, '$1-$2-$3T$4:$5:$6Z')).getTime() + Number.parseInt(xAmzExpires) * 1000);
          const now = new Date();

          if (expiryTime < now) {
            console.log(`[SW][Cache] Skipping caching for ${row.path} - URL already expired at ${expiryTime.toISOString()}`);
            return;
          }

          if (await cache.match(row.path)) {
            console.log(`[SW][Cache] Image already cached for ${row.path}`);
            return;
          }

          const response = await fetch(row.path);
          const newHeaders = new Headers(response.headers);
          newHeaders.set('Cross-Origin-Resource-Policy', 'cross-origin');

          const cachedResponse = new Response(response.body, {
            status: response.status,
            statusText: response.statusText,
            headers: newHeaders,
          });

          // Cache successful responses
          if (response.ok) {
            await cache.put(row.path, cachedResponse.clone());
            console.log(`[SW][Cache] Cached image from ${row.path}`);
            return cachedResponse;
          }
        }));

        offset += limit;
      }
    }
    catch (error) {
      void error;
      console.error('[SW][Cache] Error caching images:', error);
    }
    finally {
      const waitTime = 5 * 60 * 1000; // 5 minutes
      console.log(`[SW][Cache] Retrying image caching in ${waitTime / 1000} seconds...`);

      setTimeout(() => {
        void this.cacheImages();
      }, waitTime);
    }
  },

  _pushingData: {
    surveySlugs: [],
    async progressCallback(progress) {
      console.error('Unimplemented progress callback:', progress);
    },
  },
  async pushMaster(_params, _progressCallback) {
    await this.checkSQLite();

    if (_progressCallback) {
      this._pushingData.progressCallback = _progressCallback;
    }

    if (_params.force && this._pushingData.timeoutId) {
      clearTimeout(this._pushingData.timeoutId);
    }

    if (_params.surveySlug) {
      if (!this._pushingData.surveySlugs.includes(_params.surveySlug)) {
        this._pushingData.surveySlugs.push(_params.surveySlug);
      }
      else if (!_params.force) {
        console.log(
          `[SW][Push] Survey ${_params.surveySlug} already set in this session, skipping...`,
        );
        return;
      }
    }

    for (const surveySlug of this._pushingData.surveySlugs) {
      const params = { surveySlug };
      const pushProgress = { current: 0, total: 0 };

      try {
        console.log('[SW][Push] Pushing local changes for survey:', params.surveySlug);
        await this._pushingData.progressCallback?.({ stage: 'push', total: 0, percentage: 0 });

        const limit = 1000;

        const entitiesResp = await tsRestClient.sync.entities();
        if (entitiesResp.status !== 200) {
          console.error('[SW][Push] Failed to fetch entities list');
          throw new Error('Failed to fetch entities');
        }

        // Initialize database with all entity schemas
        await this._sqliteInitDb(entitiesResp.body);

        // Only consider entities relevant to survey submissions for pushing, to optimize and avoid unnecessary processing of unrelated entities
        const entities = entitiesResp.body.filter((entity) => {
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'user_survey_sessions')
            return true;
          // system_survey_submissions
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submissions')
            return true;
          // system_survey_submission_custom_fields
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_custom_fields')
            return true;
          // system_survey_submission_meals
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_meals')
            return true;
          // system_survey_submission_foods
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_foods')
            return true;
          // system_survey_submission_meal_custom_fields
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_meal_custom_fields')
            return true;
          // system_survey_submission_missing_foods
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_missing_foods')
            return true;
          // system_survey_submission_nutrients
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_nutrients')
            return true;
          // system_survey_submission_portion_size_fields
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_portion_size_fields')
            return true;
          // system_survey_submission_food_custom_fields
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_food_custom_fields')
            return true;
          // system_survey_submission_fields
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_fields')
            return true;
          // system_survey_submission_external_sources
          if (entity.schema.toLowerCase() === 'system' && entity.tableName === 'survey_submission_external_sources')
            return true;
          return false;
        });

        await this._pushingData.progressCallback?.({ stage: 'push', total: entities.length, percentage: 0 });

        const checkpoints = await this._getSyncCheckpoints(
          entities.map(entity => `${entity.schema}${entity.modelName}` as EntityEnum),
        );

        const entityLocalChanges = await Promise.all(
          entities.map(async (entity) => {
            const entityName = `${entity.schema}${entity.modelName}` as EntityEnum;
            const checkpoint = checkpoints[entityName];

            let lastPushedAt = checkpoint?.last_pushed_at || new Date(0).toISOString();
            if (new Date(lastPushedAt).toISOString() === new Date(0).toISOString()) {
              lastPushedAt = checkpoint?.last_synced_at || new Date(0).toISOString();
            }

            const localChanges = await this._getLocalChanges(entityName, {
              since: lastPushedAt,
              countOnly: true,
            });
            return { entity, entityName, lastPushedAt, localChangesCount: localChanges?.count || 0 };
          }),
        );

        pushProgress.total = entityLocalChanges.reduce((sum, e) => sum + e.localChangesCount, 0);

        if (pushProgress.total === 0) {
          console.log('[SW][Push] No local changes to push');
        }

        for (const status of entityLocalChanges) {
          const { entityName, entity, lastPushedAt, localChangesCount } = status;

          if (localChangesCount === 0) {
            continue;
          }

          console.log(`[SW][Push] Pushing changes for ${entityName}...`);

          try {
            let pageOffset = 0; // status.push_pagination_offset;
            let pageCount = 0;
            let hasMorePages = true;
            let finalLastUpdatedAt: number = 0;

            while (hasMorePages) {
              const localChanges = await this._getLocalChanges(entityName, {
                since: lastPushedAt,
                limit,
                offset: pageOffset,
              });
              if (localChanges.count === 0) {
                hasMorePages = false;
                break;
              }

              console.log('Got local changes for', entityName, localChanges);

              finalLastUpdatedAt = localChanges.records.reduce((max, record) => {
                const updatedAt = record?.updated_at || record?.updatedAt;
                if (!updatedAt) {
                  return max;
                }
                const updatedTime = new Date(updatedAt).getTime();
                return updatedTime > max ? updatedTime : max;
              }, finalLastUpdatedAt);

              // Build push request
              const pushRequest = {
                surveySlug: params.surveySlug,
                pagination: { offset: pageOffset, limit },
                records: localChanges.records.map((record: Record<string, unknown>) => {
                  return Object.keys(record).reduce(
                    (acc, key) => {
                      if (key === 'operation') {
                        return { ...acc, operation: record[key] };
                      }
                      if (key === 'updated_at' || key === 'updatedAt') {
                        record[key] = new Date(record[key] as string).toISOString();
                      }

                      const column = entity.columns.find(col => col.columnName === key);
                      return column ? { ...acc, [column?.fieldName]: record[key] } : acc;
                    },
                    {} as Record<string, unknown>,
                  );
                }),
              };

              // Push this page to server
              const pushResp = await tsRestClient.sync.push({
                params: { entity: entityName },
                body: pushRequest as any, // ts-rest will validate with Zod schema
              });

              if (pushResp.status !== 200) {
                // Mark push as failed with error
                await this._setPushCheckpoints([
                  {
                    entityName,
                    status: {
                      push_status: 'failed',
                      push_pagination_offset: pageOffset,
                      push_error_message: `Failed to push page ${pageCount}`,
                    },
                  },
                ]);

                throw new Error(`Push failed for page ${pageCount} of ${entityName}`);
              }

              const { accepted, rejected, conflicted } = pushResp.body;
              pushProgress.current += localChanges.records.length;
              pageCount++;

              await this._setPushCheckpoints([
                {
                  entityName,
                  status: {
                    last_pushed_at: new Date(lastPushedAt).toISOString(),
                    push_status: 'in_progress',
                    push_pagination_offset: 0,
                    push_error_message: null,
                  },
                },
              ]);

              // Update push checkpoint with new offset for resumption
              await this._setPushCheckpoints([
                {
                  entityName,
                  status: { push_pagination_offset: pageOffset + limit },
                },
              ]);

              if (pushProgress.total > 0) {
                await this._pushingData.progressCallback?.({
                  stage: 'push',
                  total: pushProgress.total,
                  percentage: Math.round((pushProgress.current / pushProgress.total) * 100),
                });

                console.log(
                  `[SW][Push] Pushed page ${pageCount} for ${entityName}. Accepted: ${accepted}, Rejected: ${rejected}, Conflicted: ${conflicted}`,
                );
              }

              // Check if there are more pages
              if (localChanges.records.length < limit) {
                hasMorePages = false;
              }
              else {
                pageOffset += limit;
              }
            }

            await this._setPushCheckpoints([
              {
                entityName,
                status: {
                  last_pushed_at: new Date(finalLastUpdatedAt).toISOString(),
                  push_status: 'completed',
                  push_pagination_offset: 0,
                  push_error_message: null,
                },
              },
            ]);

            console.log(`[SW][Push] ✓ Completed push for ${entityName}`);
          }
          catch (error) {
            await this._setPushCheckpoints([
              {
                entityName,
                status: {
                  push_status: 'failed',
                  push_error_message: error instanceof Error ? error.message : String(error),
                },
              },
            ]);

            console.error(`[SW][Push] ✗ Failed to push ${entityName}:`, error);
          }
        }

        console.log('[SW][Push] ✓ All pushes completed');
      }
      catch (error) {
        console.log('[SW][Push] ✗ Push master error:', error);
      }
      finally {
        await this._pushingData.progressCallback?.({
          stage: 'complete',
          percentage: Math.round((pushProgress.current / pushProgress.total) * 100),
        });
      }
    }

    let waitTime = 15 * 60 * 1000; // 15 minutes
    if (_params.force === true && _params.timeout) {
      waitTime = _params.timeout;
    }

    console.log(`[SW] Scheduling next push in ${waitTime / 1000} seconds...`);

    this._pushingData.timeoutId = setTimeout(() => {
      void this.pushMaster({ ..._params, surveySlug: '' }, this._pushingData.progressCallback);
    }, waitTime) as unknown as number;
  },

  async searchFood(params) {
    if (!params?.term) {
      console.log('[SW][Search] No keyword provided for searchFood');
      throw new Error('No search term provided');
    }

    try {
      return await oramaSearch(this._oramaIndices[params.surveySlug], params);
    }
    catch (error) {
      void error;
      console.error('[SW][Search] Error searching Orama index. Try rebuilding the index.', error);

      try {
        await this.buildOramaIndex({ surveySlug: params.surveySlug, force: true });
        return await oramaSearch(this._oramaIndices[params.surveySlug], params);
      }
      catch (buildError) {
        void buildError;
        console.error('[SW][Search] Error searching Orama index:', buildError);
        return { hits: [], count: 0, elapsed: { raw: 0, formatted: '0ms' } };
      }
    }
  },
};

// Handle Comlink port setup from Main Thread
self.addEventListener('message', (event) => {
  if (event.data?.type === 'INIT_COMLINK_PORT') {
    const port = event.data.port as MessagePort;
    Comlink.expose(provider, port);
  }
});
