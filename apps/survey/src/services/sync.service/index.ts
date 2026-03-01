import type { BaseSyncService, SyncConfig, SyncServiceType } from '@intake24/common/sync';
import { SyncFactory } from '@intake24/common/sync';
import IdbSyncService from './idbSync';

const config: SyncConfig = {
  service: (import.meta.env.VITE_SYNC_SERVICE || 'firebase') as SyncServiceType,
};

if (config.service === 'firebase') {
  config.firebase = {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || '',
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '',
    appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
    databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL || '',
  };
}
else if (config.service === 'appsync') {
  config.appsync = {
    endpoint: import.meta.env.VITE_APPSYNC_API_ENDPOINT || '',
    apiKey: import.meta.env.VITE_APPSYNC_API_KEY || '',
    region: import.meta.env.VITE_APPSYNC_REGION || '',
  };
}

let syncInstance = null as BaseSyncService | null;

// Initialize and get the pub/sub service
export async function initializeSync() {
  if (syncInstance) {
    return syncInstance;
  }

  syncInstance = new IdbSyncService(SyncFactory.create(config));
  await syncInstance.connect();

  return syncInstance;
}

// Get the initialized pub/sub service
export function getSync() {
  if (!syncInstance) {
    throw new Error(
      'Sync service not initialized. Call initializeSync() in your app setup.',
    );
  }
  return syncInstance;
}
