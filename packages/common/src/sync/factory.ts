import type { BaseSyncService } from './base';
import type { SyncConfig } from './types';
import { AppSyncService } from './appsync';
import { FirebaseService } from './firebase';

export class SyncFactory {
  static create(config: SyncConfig): BaseSyncService {
    switch (config.service) {
      case 'firebase':
        if (!config.firebase) {
          throw new Error('Firebase configuration is required');
        }
        return new FirebaseService(config.firebase);

      case 'appsync':
        if (!config.appsync) {
          throw new Error('AppSync configuration is required');
        }
        return new AppSyncService(config.appsync);

      default:
        throw new Error(`Unknown pub/sub service: ${config?.service}`);
    }
  }
}
