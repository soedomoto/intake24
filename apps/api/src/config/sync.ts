import { SyncConfig, SyncServiceType } from '@intake24/common/sync';

export { SyncConfig } from '@intake24/common/sync';

const syncConfig: SyncConfig = {
  service: (process.env.SYNC_SERVICE || 'firebase') as SyncServiceType,
};

if (syncConfig.service === 'firebase') {
  syncConfig.firebase = {
    apiKey: process.env.FIREBASE_API_KEY || '',
    projectId: process.env.FIREBASE_PROJECT_ID || '',
    messagingSenderId: process.env.FIREBASE_MESSAGING_SENDER_ID || '',
    appId: process.env.FIREBASE_APP_ID || '',
    databaseURL: process.env.FIREBASE_DATABASE_URL || '',
  };

  // Validate Firebase config
  const required = ['apiKey', 'projectId', 'messagingSenderId', 'appId', 'databaseURL'] as const;
  const missing = required.filter(key => !syncConfig.firebase?.[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing Firebase configuration: ${missing.join(', ')}. Please check your .env file.`,
    );
  }
}
else if (syncConfig.service === 'appsync') {
  syncConfig.appsync = {
    endpoint: process.env.APPSYNC_API_ENDPOINT || '',
    apiKey: process.env.APPSYNC_API_KEY || '',
    region: process.env.APPSYNC_REGION || '',
  };

  // Validate AppSync config
  const required = ['endpoint', 'apiKey', 'region'] as const;
  const missing = required.filter(key => !syncConfig.appsync?.[key]);

  if (missing.length > 0) {
    throw new Error(
      `Missing AppSync configuration: ${missing.join(', ')}. Please check your .env file.`,
    );
  }
}

export default syncConfig;
