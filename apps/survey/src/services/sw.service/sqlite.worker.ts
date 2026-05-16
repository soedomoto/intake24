import type { SQLiteApis } from './types';
import * as Comlink from 'comlink';
import type { SQLiteClient } from '@intake24/sqlite-utils';
import { getIntake24SQLiteClient } from '../sqlite.service';

// @ts-expect-error - Type definitions don't seem to be up to date with the latest version of the library
import '@intake24/sqlite-utils/adapters/engine/browser/sqlite-wasm';

interface ParserConfig {
  arrayFields?: string[]; // Explicit array fields
  autoDetect?: boolean; // Auto-detect from duplicates
  deduplicateBy?: string; // Field to deduplicate arrays (e.g., 'id')
  returnFlatRowsWhenNoDots?: boolean; // Return rows as-is when no dotted keys are present
}

function flatToNestedHybrid(rows: any[], config: ParserConfig = {}) {
  const {
    arrayFields = [],
    autoDetect = true,
    deduplicateBy = 'id',
    returnFlatRowsWhenNoDots = true,
  } = config;
  const arraySet = new Set(arrayFields);

  if (returnFlatRowsWhenNoDots && !rows.some(row => Object.keys(row).some(key => key.includes('.')))) {
    return rows;
  }

  // Auto-detect arrays when the same path has multiple distinct items per root
  if (autoDetect) {
    const pathValues = new Map<string, Set<unknown>>();

    rows.forEach((row, rowIndex) => {
      const rootId = row.id ?? `__row_${rowIndex}`;
      Object.keys(row).forEach((key) => {
        if (!key.includes('.'))
          return;
        const path = key.split('.').slice(0, -1).join('.');
        const setKey = `${rootId}:${path}`;
        const dedupKeyPath = `${path}.${deduplicateBy}`;
        const dedupValue = row[dedupKeyPath] ?? `__row_${rowIndex}`;

        if (!pathValues.has(setKey)) {
          pathValues.set(setKey, new Set());
        }

        pathValues.get(setKey)?.add(dedupValue);
      });
    });

    pathValues.forEach((values, key) => {
      if (values.size > 1) {
        const [, path] = key.split(':');
        arraySet.add(path);
      }
    });
  }

  const map = new Map();

  rows.forEach((row, rowIndex) => {
    const rootId = row.id ?? `__row_${rowIndex}`;
    if (!map.has(rootId)) {
      map.set(rootId, {});
    }

    const obj = map.get(rootId);

    Object.entries(row).forEach(([key, value]) => {
      if (value === null || value === undefined)
        return;

      const parts = key.split('.');
      let current = obj;

      for (let i = 0; i < parts.length - 1; i++) {
        const part = parts[i];
        const fieldPath = parts.slice(0, i + 1).join('.');
        const isArray = arraySet.has(fieldPath);

        if (!current[part]) {
          current[part] = isArray ? [] : {};
        }

        current = current[part];
      }

      const lastPart = parts[parts.length - 1];
      const parentPath = parts.slice(0, -1).join('.');

      if (arraySet.has(parentPath) && Array.isArray(current)) {
        // Get the dedup key value from the current row
        const dedupKeyPath = [...parts.slice(0, -1), deduplicateBy].join('.');
        const dedupValue = row[dedupKeyPath];

        // Check if item with same dedup value already exists
        const existingIndex = current.findIndex(
          (item: any) => item[deduplicateBy] === dedupValue,
        );

        if (existingIndex === -1) {
          // New item, create it
          current.push({ [lastPart]: value });
        }
        else {
          // Item exists, merge the field
          current[existingIndex][lastPart] = value;
        }
      }
      else {
        current[lastPart] = value;
      }
    });
  });

  return Array.from(map.values());
}

let client: SQLiteClient | null = null;

async function executeSql<T extends Record<string, unknown>>(sql: string, params: any = []): Promise<T[]> {
  try {
    // const dbResult = db.exec({
    //   sql,
    //   bind: params,
    //   rowMode: 'object',
    //   returnValue: 'resultRows',
    // });

    const dbResult = await client?.$queryRaw<T>(sql, ...(Array.isArray(params) ? params : [params]));

    if (!dbResult || dbResult.length === 0) {
      return [];
    }

    const transformedRows = flatToNestedHybrid(dbResult);
    return transformedRows;
  }
  catch (error) {
    console.error('SQL execution error:', { sql, params, error });
    throw error;
  }
}

const provider: SQLiteApis = {
  async sqlitePing(): Promise<boolean> {
    return true; // Just acknowledge we're alive
  },

  async sqliteExecute(query, values) {
    return await executeSql(query, values);
  },
};

// Handle Comlink port setup from Main Thread
globalThis.addEventListener('message', async (event) => {
  if (event.data?.type === 'INIT_COMLINK_PORT') {
    client = await getIntake24SQLiteClient();
    const port = event.data.port as MessagePort;
    Comlink.expose(provider, port);
  }
});
