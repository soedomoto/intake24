import differenceWith from 'lodash/differenceWith';
import isEqual from 'lodash/isEqual';
import { BaseSyncService } from '@intake24/common/sync';
import type { SubscriptionCallback, SubscriptionHandle } from '@intake24/common/sync';
import idbService from '../idb.service';

const isObject = (val: any) => val && typeof val === 'object' && !Array.isArray(val);

class IdbSyncService extends BaseSyncService {
  private instance: BaseSyncService | null = null;

  constructor(instance: BaseSyncService) {
    super();
    this.instance = instance;
  }

  connect(): Promise<void> {
    if (!this.instance) {
      throw new Error('Sync service instance not provided');
    }

    return this.instance.connect();
  }

  disconnect(): Promise<void> {
    if (!this.instance) {
      throw new Error('Sync service instance not provided');
    }

    return this.instance.disconnect();
  }

  publish<T = unknown>(topic: string, data: T, metadata?: Record<string, unknown>): Promise<void> {
    if (!this.instance) {
      throw new Error('Sync service instance not provided');
    }

    return this.instance.publish(topic, data, metadata);
  }

  subscribe<T = unknown>(topic: string, callback: SubscriptionCallback<T>): SubscriptionHandle {
    if (!this.instance) {
      throw new Error('Sync service not initialized');
    }

    return this.instance.subscribe<any>(topic, async (data) => {
      const latestData = await idbService.get('syncData', topic);

      let diff;
      if (Array.isArray(latestData) && Array.isArray(data)) {
        diff = differenceWith(latestData, data, isEqual);
      }
      else if (isObject(latestData) && isObject(data)) {
        // Deep diff for objects: return keys that are different or missing
        diff = {};
        const allKeys = new Set([
          ...Object.keys(latestData || {}),
          ...Object.keys(data || {}),
        ]);
        for (const key of allKeys) {
          // @ts-expect-error - we want to allow any shape of data and handle diffing based on type
          if (!isEqual(latestData?.[key], data?.[key])) {
            // @ts-expect-error - we want to allow any shape of data and handle diffing based on type
            diff[key] = data?.[key];
          }
        }
        // If no diff, set to null
        if (Object.keys(diff).length === 0)
          diff = null;
      }
      else if (
        (typeof latestData !== typeof data) ||
        (latestData !== data && !isObject(latestData) && !Array.isArray(latestData))
      ) {
        // Primitives or type mismatch
        diff = data;
      }
      else {
        // Fallback: no diff
        diff = null;
      }

      await idbService.set('syncData', topic, data);

      if (diff)
        callback(diff as any);
    });
  }
}

export default IdbSyncService;
