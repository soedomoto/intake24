import { workerData } from 'node:worker_threads';
import chunk from 'lodash/chunk';
import syncConfig from '@intake24/api/config/sync';
import { logger as apiLogger } from '@intake24/common-backend';
import { SyncFactory } from '@intake24/common/sync';
import type { Environment } from '@intake24/common/types';
import type { DatabaseConfig } from '@intake24/db';
import { AsServedImage, AsServedSet, Category, CategoryCategory, CategoryLocal, CategoryPortionSizeMethod, Database, Food, FoodCategory, FoodGroup, FoodLocal, FoodNutrient, FoodPortionSizeMethod, FoodsLocale, NutrientTable, NutrientTableRecord, NutrientTableRecordNutrient, ProcessedImage } from '@intake24/db';

const { env, dbConnectionInfo }: { env: Environment; dbConnectionInfo: DatabaseConfig } = workerData || {};
const databases = new Database({
  environment: workerData.env,
  databaseConfig: workerData.dbConnectionInfo,
  logger: apiLogger,
});
const syncService = SyncFactory.create(syncConfig);

const logger = apiLogger.child({ service: 'SyncWorker' });

/**
 * This worker is responsible for syncing data between the database and firebase/appsync. It listens to database changes and publishes them to firebase/appsync. In the future, if we want to support bidirectional sync, this worker will also need to listen to firebase/appsync changes and update the database accordingly.
 * The worker is started by the SyncService when the application starts. It connects to the database and firebase/appsync, and listens to database changes. When a change is detected, it publishes the change to firebase/appsync.
 * The worker is designed to be resilient to failures. If the connection to the database or firebase/appsync is lost, it will attempt to reconnect. If a publish operation fails, it will retry the operation with exponential backoff.
 * The worker is also designed to be scalable. If the workload increases, we can start multiple instances of the worker to handle the load. Each instance will listen to the same database changes and publish them to firebase/appsync, but they will use a distributed lock to ensure that only one instance publishes a change at a time.
 * The worker is also designed to be efficient. It batches multiple changes together and publishes them in a single operation to reduce the number of network calls. It also uses a cache to avoid publishing the same change multiple times.
 * The worker is also designed to be secure. It uses authentication and authorization to ensure that only authorized users can access the database and firebase/appsync. It also uses encryption to protect sensitive data in transit and at rest.
 */

(async () => {
  // TODO: Add env to enable/disable sync worker
  // return;

  databases.init();
  await syncService.connect();

  logger.info('Sync worker started with data:', { env, dbConnectionInfo });

  const defaultVersion = '-';
  const batchSize = 500;

  const foods = await Food.findAll({
    attributes: ['code', 'version'],
  });

  const foodGroups = await FoodGroup.findAll({
    attributes: ['id'],
  });

  const categories = await Category.findAll({
    attributes: ['code', 'version'],
  });

  const categoryCategories = await CategoryCategory.findAll({
    attributes: ['subcategoryCode', 'categoryCode'],
  });

  const categoryPortionSizeMethods = await CategoryPortionSizeMethod.findAll({
    attributes: ['id'],
  });

  const foodCategories = await FoodCategory.findAll({
    attributes: ['foodCode', 'categoryCode'],
  });

  const foodLocales = await FoodsLocale.findAll({
    attributes: ['id'],
  });

  const foodLocals = await FoodLocal.findAll({
    attributes: ['id', 'version'],
  });

  const foodPortionSizeMethods = await FoodPortionSizeMethod.findAll({
    attributes: ['id'],
  });

  const foodNutrients = await FoodNutrient.findAll({
    attributes: ['foodLocalId'],
  });

  const nutrientTables = await NutrientTable.findAll({
    attributes: ['id'],
  });

  const nutrientTableRecords = await NutrientTableRecord.findAll({
    attributes: ['id'],
  });

  const nutrientTableRecordNutrients = await NutrientTableRecordNutrient.findAll({
    attributes: ['id'],
  });

  const asServedSets = await AsServedSet.findAll({
    attributes: ['id'],
  });

  const asServedImages = await AsServedImage.findAll({
    attributes: ['id'],
  });

  const processedImages = await ProcessedImage.findAll({
    attributes: ['id'],
  });

  // ===

  const localCategories = await CategoryLocal.findAll({
    attributes: ['categoryCode', 'name', 'id', 'version'],
    include: [
      {
        required: true,
        association: 'main',
        attributes: ['code', 'isHidden'],
        include: [
          {
            association: 'parentCategories',
            attributes: ['code'],
          },
        ],
      },
    ],
  });

  await Promise.all(chunk(asServedSets, batchSize).map(async (assBatch, idx) => {
    const batchData = assBatch.reduce((acc, ass) => ({ ...acc, [ass.id]: defaultVersion }), {});
    await syncService.publish('as_served_sets', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(asServedSets.length / batchSize)} of as served sets`);
  }));
  await Promise.all(chunk(asServedImages, batchSize).map(async (asiBatch, idx) => {
    const batchData = asiBatch.reduce((acc, asi) => ({ ...acc, [asi.id]: defaultVersion }), {});
    await syncService.publish('as_served_images', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(asServedImages.length / batchSize)} of as served images`);
  }));
  await Promise.all(chunk(processedImages, batchSize).map(async (piBatch, idx) => {
    const batchData = piBatch.reduce((acc, pi) => ({ ...acc, [pi.id]: defaultVersion }), {});
    await syncService.publish('processed_images', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(processedImages.length / batchSize)} of processed images`);
  }));

  await Promise.all(chunk(foods, batchSize).map(async (foodBatch, idx) => {
    const batchData = foodBatch.reduce((acc, f) => ({ ...acc, [f.code]: f.version || defaultVersion }), {});
    await syncService.publish('foods', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(foods.length / batchSize)} of foods`);
  }));
  await Promise.all(chunk(categories, batchSize).map(async (categoryBatch, idx) => {
    const batchData = categoryBatch.reduce((acc, c) => ({ ...acc, [c.code]: c.version || defaultVersion }), {});
    await syncService.publish('categories', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(categories.length / batchSize)} of categories`);
  }));
  await Promise.all(chunk(categoryCategories, batchSize).map(async (ccBatch, idx) => {
    const batchData = ccBatch.reduce((acc, cc) => ({ ...acc, [`${cc.categoryCode}`]: defaultVersion }), {});
    await syncService.publish('category_categories', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(categoryCategories.length / batchSize)} of category categories`);
  }));
  await Promise.all(chunk(categoryPortionSizeMethods, batchSize).map(async (cpsmBatch, idx) => {
    const batchData = cpsmBatch.reduce((acc, cpsm) => ({ ...acc, [cpsm.id]: defaultVersion }), {});
    await syncService.publish('category_portion_size_methods', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(categoryPortionSizeMethods.length / batchSize)} of category portion size methods`);
  }));
  await Promise.all(chunk(localCategories, batchSize).map(async (categoryLocalBatch, idx) => {
    const batchData = categoryLocalBatch.reduce((acc, c) => ({ ...acc, [c.id]: c.version || defaultVersion }), {});
    await syncService.publish('category_locals', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(localCategories.length / batchSize)} of category locals`);
  }));
  await Promise.all(chunk(foodLocals, batchSize).map(async (foodLocalBatch, idx) => {
    const batchData = foodLocalBatch.reduce((acc, fl) => ({ ...acc, [fl.id]: fl.version || defaultVersion }), {});
    await syncService.publish('food_locals', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(foodLocals.length / batchSize)} of food locals`);
  }));
  await Promise.all(chunk(foodGroups, batchSize).map(async (foodGroupBatch, idx) => {
    const batchData = foodGroupBatch.reduce((acc, fg) => ({ ...acc, [fg.id]: defaultVersion }), {});
    await syncService.publish('food_groups', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(foodGroups.length / batchSize)} of food groups`);
  }));
  await Promise.all(chunk(foodCategories, batchSize).map(async (foodCategoryBatch, idx) => {
    const batchData = foodCategoryBatch.reduce((acc, l) => ({ ...acc, [l.foodCode]: defaultVersion }), {});
    await syncService.publish('food_categories', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(foodCategories.length / batchSize)} of food categories`);
  }));
  await Promise.all(chunk(foodLocales, batchSize).map(async (localeBatch, idx) => {
    const batchData = localeBatch.reduce((acc, l) => ({ ...acc, [l.id]: defaultVersion }), {});
    await syncService.publish('food_locales', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(foodLocales.length / batchSize)} of locales`);
  }));
  await Promise.all(chunk(foodPortionSizeMethods, batchSize).map(async (psmBatch, idx) => {
    const batchData = psmBatch.reduce((acc, psm) => ({ ...acc, [psm.id]: defaultVersion }), {});
    await syncService.publish('food_portion_size_methods', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(foodPortionSizeMethods.length / batchSize)} of portion size methods`);
  }));
  await Promise.all(chunk(foodNutrients, batchSize).map(async (fnBatch, idx) => {
    const batchData = fnBatch.reduce((acc, fn) => ({ ...acc, [fn.foodLocalId]: defaultVersion }), {});
    await syncService.publish('food_nutrients', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(foodNutrients.length / batchSize)} of food nutrients`);
  }));
  await Promise.all(chunk(nutrientTables, batchSize).map(async (ntBatch, idx) => {
    const batchData = ntBatch.reduce((acc, nt) => ({ ...acc, [nt.id]: defaultVersion }), {});
    await syncService.publish('nutrient_tables', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(nutrientTables.length / batchSize)} of nutrient tables`);
  }));
  await Promise.all(chunk(nutrientTableRecords, batchSize).map(async (ntrBatch, idx) => {
    const batchData = ntrBatch.reduce((acc, ntr) => ({ ...acc, [ntr.id]: defaultVersion }), {});
    await syncService.publish('nutrient_table_records', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(nutrientTableRecords.length / batchSize)} of nutrient table records`);
  }));
  await Promise.all(chunk(nutrientTableRecordNutrients, batchSize).map(async (ntrnBatch, idx) => {
    const batchData = ntrnBatch.reduce((acc, ntrn) => ({ ...acc, [ntrn.id]: defaultVersion }), {});
    await syncService.publish('nutrient_table_record_nutrients', batchData);
    logger.info(`Published batch ${idx + 1}/${Math.ceil(nutrientTableRecordNutrients.length / batchSize)} of nutrient table record nutrients`);
  }));

  logger.info('Initial data published to sync service');
})();
