import sqlite3InitModule, { Database, OpfsDatabase, Sqlite3Static } from '@sqlite.org/sqlite-wasm';

let sqlite3: Sqlite3Static | null = null;
const dbs: Map<string, { db: Database | OpfsDatabase; usingOpfs: boolean }> = new Map();

type MessageType = 'init' | 'create' | 'exec' | 'query' | 'serialize' | 'load' | 'cleanup' | 'transaction-begin' | 'transaction-commit' | 'transaction-rollback' | 'last-insert-id';

interface WorkerMessage {
  id: string;
  type: MessageType;
  dbId?: string;
  path?: string;
  sql?: string;
  params?: any[];
  data?: Uint8Array;
  initialData?: Uint8Array;
}

// Initialize sqlite3 module when worker starts
async function initSqlite3() {
  if (!sqlite3) {
    sqlite3 = await sqlite3InitModule();
  }
  return sqlite3;
}

// Serialize DB to Uint8Array
function serializeDb(db: Database | OpfsDatabase): Uint8Array {
  // Use the built-in helper - works on both Database and OpfsDatabase
  const serialized = (db as any).serialize();
  if (!serialized || !(serialized instanceof Uint8Array)) {
    throw new Error('Serialization failed: invalid result');
  }
  return serialized;
}

// Deserialize Uint8Array into a new DB
async function deserializeDb(
  db: Database | OpfsDatabase,
  data: Uint8Array,
): Promise<Database | OpfsDatabase> {
  if (!data || !(data instanceof Uint8Array)) {
    throw new Error('Invalid data: expected Uint8Array');
  }

  try {
    const sqlite3 = await initSqlite3();

    // Allocate space in WASM heap
    const ptr = sqlite3.wasm.alloc(data.byteLength);
    try {
      // Copy bytes into WASM memory
      sqlite3.wasm.heap8u().set(data, ptr);

      const rc = sqlite3.capi.sqlite3_deserialize(
        db.pointer!, // db pointer
        'main', // schema
        ptr, // data pointer
        data.byteLength, // db size (bytes used)
        data.byteLength, // buffer size
        sqlite3.capi.SQLITE_DESERIALIZE_FREEONCLOSE |
        sqlite3.capi.SQLITE_DESERIALIZE_RESIZEABLE,
      );

      if (rc !== sqlite3.capi.SQLITE_OK) {
        throw new Error(`Deserialization failed with code: ${rc}`);
      }
      // Note: SQLITE_DESERIALIZE_FREEONCLOSE transfers ownership to SQLite,
      // so we don't call sqlite3.wasm.dealloc(ptr) here
    }
    catch (e) {
      // Only free if deserialization failed (ownership not transferred)
      sqlite3.wasm.dealloc(ptr);
      throw e;
    }
  }
  catch (e) {
    db.close();
    throw e;
  }

  return db;
}

async function handleMessage(message: WorkerMessage) {
  try {
    switch (message.type) {
      case 'init': {
        await initSqlite3();
        return { success: true };
      }

      case 'create': {
        const sqlite3 = await initSqlite3();
        const dbId = message.dbId!;
        const path = message.path!;
        const initialData = message.initialData;

        let db: Database | OpfsDatabase;
        let usingOpfs = false;

        if (initialData) {
          // Always use in-memory when initial buffer is provided
          db = new sqlite3.oo1.DB(':memory:', 'ct');
          (db as any).deserialize(initialData);
        }
        else {
          const dbPath = path?.startsWith('/') ? path : `/${path}`;
          if ('opfs' in sqlite3) {
            // Use OPFS native persistence directly
            db = new sqlite3.oo1.OpfsDb(dbPath, 'ct');
            usingOpfs = true;
          }
          else {
            // Fallback to in-memory with manual serialization
            db = new sqlite3.oo1.DB(':memory:', 'ct');
          }
        }

        dbs.set(dbId, { db, usingOpfs });
        return { success: true, usingOpfs };
      }

      case 'exec': {
        const { db } = dbs.get(message.dbId!)!;
        if (!db) {
          throw new Error(`Database not found for ID: ${message.dbId}`);
        }

        if (!message.sql) {
          throw new Error('No SQL provided for exec');
        }

        db.exec(message.sql);
        return { success: true };
      }

      case 'query': {
        const { db } = dbs.get(message.dbId!)!;
        if (!db) {
          throw new Error(`Database not found for ID: ${message.dbId}`);
        }

        if (!message.sql) {
          throw new Error('No SQL provided for exec');
        }

        const result: any[] = [];
        db.exec({
          sql: message.sql,
          bind: message.params || [],
          rowMode: 'object',
          callback: (row: any) => {
            result.push(row);
          },
        });
        return { success: true, result };
      }

      case 'serialize': {
        const { db } = dbs.get(message.dbId!)!;
        if (!db) {
          throw new Error(`Database not found for ID: ${message.dbId}`);
        }

        const serialized = serializeDb(db);
        return { success: true, data: serialized };
      }

      case 'load': {
        const dbId = message.dbId!;
        const sqlite3 = await initSqlite3();

        if (!message.data || !(message.data instanceof Uint8Array)) {
          throw new Error('Invalid data: expected Uint8Array');
        }

        const entry = dbs.get(dbId);
        if (entry) {
          entry.db.close();
        }

        const db = new sqlite3.oo1.DB(':memory:', 'ct');
        await deserializeDb(db, message.data);
        dbs.set(dbId, { db, usingOpfs: false });
        return { success: true };
      }

      case 'cleanup': {
        const dbId = message.dbId!;
        const entry = dbs.get(dbId);
        if (entry) {
          entry.db.close();
          dbs.delete(dbId);
        }
        return { success: true };
      }

      case 'transaction-begin': {
        const { db } = dbs.get(message.dbId!)!;
        if (!db) {
          throw new Error(`Database not found for ID: ${message.dbId}`);
        }
        db.exec('BEGIN');
        return { success: true };
      }

      case 'transaction-commit': {
        const { db } = dbs.get(message.dbId!)!;
        if (!db) {
          throw new Error(`Database not found for ID: ${message.dbId}`);
        }
        db.exec('COMMIT');
        return { success: true };
      }

      case 'transaction-rollback': {
        const { db } = dbs.get(message.dbId!)!;
        if (!db) {
          throw new Error(`Database not found for ID: ${message.dbId}`);
        }
        db.exec('ROLLBACK');
        return { success: true };
      }

      case 'last-insert-id': {
        const sqlite3 = await initSqlite3();

        const { db } = dbs.get(message.dbId!)!;
        if (!db) {
          throw new Error(`Database not found for ID: ${message.dbId}`);
        }
        if (!db.pointer) {
          throw new Error('Invalid database pointer');
        }

        const id = sqlite3.capi.sqlite3_last_insert_rowid(db.pointer!);
        return { success: true, lastInsertId: id };
      }

      default:
        return { success: false, error: `Unknown message type: ${message.type}` };
    }
  }
  catch (error) {
    return { success: false, error: (error as Error).message };
  }
}

globalThis.onmessage = async (event: MessageEvent<WorkerMessage>) => {
  const response = await handleMessage(event.data);
  globalThis.postMessage({ id: event.data.id, ...response });
};
