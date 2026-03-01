import { Worker } from 'node:worker_threads';
import { IoC } from '@intake24/api/ioc';
import { SyncFactory } from '@intake24/common/sync';

export default function syncService({ logger, syncConfig, config }: Pick<IoC, 'logger' | 'syncConfig' | 'config'>) {
  logger = logger.child({ service: 'Sync' });
  const instance = SyncFactory.create(syncConfig);

  const init = async () => {
    try {
      logger.info(`Connecting to sync service: ${syncConfig.service}`);
      await instance.connect();
      logger.info('Successfully connected to sync service');
    }
    catch (error) {
      logger.error('Failed to connect to sync service', error);
      throw error;
    }

    const _worker = new Worker('./dist/syncWorker.js', {
      workerData: {
        env: config.app.env,
        dbConnectionInfo: config.database,
      },
    });
  };

  return { instance, init };
}

export type SyncService = ReturnType<typeof syncService>;
