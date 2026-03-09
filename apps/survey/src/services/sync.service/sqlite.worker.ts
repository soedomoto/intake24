import type { Database, OpfsDatabase } from '@sqlite.org/sqlite-wasm';
import type { RPCRequest, RPCResponse } from './worker.types';
import sqlite3InitModule from '@sqlite.org/sqlite-wasm';
import camelCase from 'lodash/camelCase';
import { RpcProvider } from 'worker-rpc';
import type { ModelMetadataSchema, SyncEntityResponse } from '@intake24/common/types/http';

let db: OpfsDatabase | Database;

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
 * Generates CREATE TABLE SQL statements from ModelMetadataSchema entities
 */
function generateTableSchemas(entities: ModelMetadataSchema[]): Record<string, string> {
  const tableSchemas: Record<string, string> = {};

  for (const entity of entities) {
    const { schema, tableName, columns } = entity;
    const sqliteTableName = buildSqliteTableName(schema, tableName);
    const columnDefs: string[] = [];
    const primaryKeys: string[] = [];

    // Build column definitions
    for (const column of columns) {
      const { columnName, type, primaryKey, allowNull } = column;
      const sqliteType = mapPostgresToSqliteType(type);

      let def = `[${columnName}] ${sqliteType}`;

      // Handle NOT NULL constraint
      if (!allowNull) {
        def += ' NOT NULL';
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
        const pkColIndex = columnDefs.findIndex(def => def.startsWith(pkColName));
        if (pkColIndex >= 0) {
          columnDefs[pkColIndex] += ' PRIMARY KEY';
        }
      }
      else {
        // Composite primary key
        columnDefs.push(`PRIMARY KEY (${primaryKeys.join(', ')})`);
      }
    }

    tableSchemas[sqliteTableName] = `
    CREATE TABLE IF NOT EXISTS [${sqliteTableName}] (
      ${columnDefs.join(',\n      ')}
    )
  `;
  }

  return tableSchemas;
}

async function createTables(entities: ModelMetadataSchema[]) {
  try {
    const tableSchemas = generateTableSchemas(entities);
    for (const [tableName, createTableSql] of Object.entries(tableSchemas)) {
      try {
        // db.exec(`DROP TABLE IF EXISTS ${tableName};`);
        db.exec(createTableSql);
        console.log(`✓ Table created: ${tableName}`);
      }
      catch (error) {
        console.warn(`Warning creating table ${tableName}:`, error);
        console.warn(createTableSql);
      }
    }
    console.log('✓ All tables initialized');
  }
  catch (error) {
    console.error('Error creating tables:', error);
    throw error;
  }
}

async function initDb(entities?: ModelMetadataSchema[]) {
  try {
    if (!db) {
      // @ts-expect-error - Type definitions don't seem to be up to date with the latest version of the library
      const sql = await sqlite3InitModule({
        locateFile: (filename: string) => {
          // Map of sqlite3 library files to their public URLs
          const fileMap: { [key: string]: string } = {
            'sqlite3.wasm': '/sqlite3.wasm',
            'sqlite3-opfs-async-proxy.js': '/sqlite3-opfs-async-proxy.js',
            'sqlite3-worker1.mjs': '/sqlite3-worker1.mjs',
          };

          if (fileMap[filename]) {
            return fileMap[filename];
          }

          // Default: serve from public root
          return `/${filename}`;
        },
      });

      if ('opfs' in sql) {
        // This creates/opens a persistent file in OPFS
        try {
          db = new sql.oo1.OpfsDb('/intake24.sqlite3');
          console.log('✓ SQLite loaded on OPFS');
        }
        catch (opfsError) {
          console.warn('OPFS initialization failed, falling back to memory:', opfsError);
          db = new sql.oo1.DB();
          console.log('SQLite loaded in memory (OPFS fallback)');
        }
      }
      else {
        // OPFS not supported
        db = new sql.oo1.DB();
        console.log('SQLite loaded in memory (OPFS not supported)');
      }
    }

    // Create all tables if entities provided
    if (entities && entities.length > 0) {
      await createTables(entities);
    }
    else {
      console.warn('No entities provided for table creation');
    }
  }
  catch (err) {
    console.error('Failed to initialize SQLite:', err);
    throw err;
  }
}

function executeSql<T extends Record<string, unknown>>(sql: string, params: any[] = []): T[] {
  try {
    const result = db.exec({
      sql,
      bind: params,
      rowMode: 'object',
      returnValue: 'resultRows',
    });

    return result.map((obj) => {
      return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => [camelCase(key), value]),
      );
    }) as T[];
  }
  catch (error) {
    console.error('SQL execution error:', { sql, params, error });
    throw error;
  }
}

async function insertOrUpdateRecords(
  entity: ModelMetadataSchema,
  records: SyncEntityResponse['data'],
): Promise<void> {
  if (!records || records.length === 0) {
    return;
  }

  const { schema, tableName, columns } = entity;
  const sqliteTableName = buildSqliteTableName(schema, tableName);

  // Create mapping from fieldName to columnName
  const fieldToColumn = new Map(
    columns.map(col => [col.fieldName, col.columnName]),
  );

  try {
    db.exec('BEGIN TRANSACTION');

    for (const record of records) {
      // Extract columns with values from the record using fieldName
      const columns_with_values: { columnName: string; value: any }[] = [];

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

        columns_with_values.push({ columnName, value: transformedValue });
      }

      if (columns_with_values.length === 0) {
        console.warn(`Skipping record with no valid columns in ${sqliteTableName}`);
        continue;
      }

      // Build placeholders and column names for this record
      const columnNames = columns_with_values.map(c => `[${c.columnName}]`).join(', ');
      const placeholders = columns_with_values.map(() => '?').join(', ');
      const values = columns_with_values.map(c => c.value);

      // Build the UPSERT statement
      const upsertSql = `INSERT OR REPLACE INTO [${sqliteTableName}] (${columnNames}) VALUES (${placeholders})`;

      const stmt = db.prepare(upsertSql);
      stmt.bind(values);
      stmt.step();
      stmt.reset();
    }

    db.exec('COMMIT');
    console.log(`✓ Inserted/updated ${records.length} records in ${sqliteTableName}`);
  }
  catch (error) {
    try {
      db.exec('ROLLBACK');
    }
    catch {
      // Rollback may fail if transaction wasn't started
    }
    console.error(`Error inserting records into ${sqliteTableName}:`, error);
    throw error;
  }
}

let rpc: RpcProvider;

globalThis.onmessage = (event) => {
  if (event.data.type === 'INIT_PORT') {
    const port = event.data.port;
    rpc = new RpcProvider(msg => port.postMessage(msg));
    port.onmessage = (e: MessageEvent) => rpc.dispatch(e.data);

    // HANDLER: Let others call this worker
    rpc.registerRpcHandler<RPCRequest<'logMessage'>, RPCResponse<'logMessage'>>('logMessage', async (msg) => {
      console.log(`[Worker SQLite] received: ${msg}`);
    });

    rpc.registerRpcHandler<RPCRequest<'getThreadStatus'>, RPCResponse<'getThreadStatus'>>('getThreadStatus', async () => 'Worker Active');

    rpc.registerRpcHandler<RPCRequest<'sqliteInitDb'>, RPCResponse<'sqliteInitDb'>>('sqliteInitDb', async (msg) => {
      await initDb(msg?.entities || []);
    });

    rpc.registerRpcHandler<RPCRequest<'sqliteExecute'>, RPCResponse<'sqliteExecute'>>('sqliteExecute', async (msg) => {
      // console.log(`[Worker SQLite] executing SQL: ${msg.query}`);

      if (!db) {
        console.warn('Database not initialized');
        await initDb();
      }

      const { query, values } = msg;
      return executeSql(query, values);
    });

    rpc.registerRpcHandler<RPCRequest<'sqliteInsertUpdate'>, RPCResponse<'sqliteInsertUpdate'>>('sqliteInsertUpdate', async (msg) => {
      if (!db) {
        console.warn('Database not initialized');
        await initDb();
      }

      await insertOrUpdateRecords(msg?.entity, msg?.data);
    });
  }
};
