import type { SQLiteApis } from './types';
import * as Comlink from 'comlink';
import type { SQLiteClient } from '@intake24/sqlite-utils';

import { getIntake24SQLiteClient } from '../sqlite.service';
// @ts-expect-error - Type definitions don't seem to be up to date with the latest version of the library
import '@intake24/sqlite-utils/adapters/engine/browser/sqlite-wasm';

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

    // Transform each database row into nested structure
    const transformRow = (row: Record<string, any>): Record<string, any> => {
      const transformedObj: Record<string, any> = {};

      for (const [key, value] of Object.entries(row)) {
        const parts = key.split('.');
        const camelCaseParts = parts; // .map(part => camelCase(part));

        // Skip empty keys
        if (camelCaseParts.length === 0 || camelCaseParts.every(p => !p)) {
          continue;
        }

        let current = transformedObj;
        let navigatedSuccessfully = true;

        // Navigate/create nested structure up to the parent of final key
        for (let i = 0; i < camelCaseParts.length - 1; i++) {
          const part = camelCaseParts[i];

          // Skip empty parts in the path
          if (!part) {
            continue;
          }

          if (!(part in current)) {
            current[part] = {};
          }
          else if (typeof current[part] !== 'object' || current[part] === null) {
            console.warn(`Cannot nest under primitive value at key: ${part}`);
            navigatedSuccessfully = false;
            break;
          }

          current = current[part];
        }

        // Only set the final value if navigation completed successfully
        if (navigatedSuccessfully && current !== undefined && current !== null) {
          const finalKey = camelCaseParts[camelCaseParts.length - 1];
          if (finalKey) {
            current[finalKey] = value;
          }
        }
      }

      return transformedObj;
    };

    const transformedRows = dbResult.map(transformRow);

    // Recursively merge nested objects, converting to arrays when encountering different IDs
    const mergeObjects = (target: any, source: any): void => {
      for (const [key, sourceValue] of Object.entries(source)) {
        if (key === 'id') {
          continue; // Skip id field in merge
        }

        if (!target[key]) {
          target[key] = sourceValue;
        }
        else if (
          typeof sourceValue === 'object'
          && sourceValue !== null
          && !Array.isArray(sourceValue)
          && typeof target[key] === 'object'
          && !Array.isArray(target[key])
        ) {
          // Both are objects - check if they have different IDs (indicating different entities)
          const sourceId = (sourceValue as any).id;
          const targetId = (target[key] as any).id;

          if (sourceId !== undefined && targetId !== undefined && sourceId !== targetId) {
            // Different entities - convert to array
            target[key] = [target[key], sourceValue];
          }
          else {
            // Same entity or no ID - recursively merge
            mergeObjects(target[key], sourceValue);
          }
        }
        else if (Array.isArray(target[key])) {
          // Target is already an array
          if (Array.isArray(sourceValue)) {
            // Source is also array - merge items
            for (const item of sourceValue) {
              const itemId = (item as any).id;
              if (itemId !== undefined && !target[key].some((t: any) => (t as any).id === itemId)) {
                target[key].push(item);
              }
            }
          }
          else if (typeof sourceValue === 'object' && sourceValue !== null) {
            // Source is object - add to array if not duplicate
            const sourceId = (sourceValue as any).id;
            if (sourceId !== undefined && !target[key].some((t: any) => (t as any).id === sourceId)) {
              target[key].push(sourceValue);
            }
          }
        }
      }
    };

    // Group rows by root ID and merge (only group rows with defined IDs)
    const grouped = new Map<any, any>();
    const ungroupedRows: any[] = [];

    for (const row of transformedRows) {
      const rootId = row.id;

      // If no ID, return row as-is without grouping
      if (rootId === undefined) {
        ungroupedRows.push(row);
        continue;
      }

      if (!grouped.has(rootId)) {
        grouped.set(rootId, row);
      }
      else {
        const entity = grouped.get(rootId);
        mergeObjects(entity, row);
      }
    }

    return [...Array.from(grouped.values()), ...ungroupedRows] as T[];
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
