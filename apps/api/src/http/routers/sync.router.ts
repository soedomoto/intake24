import { initServer } from '@ts-rest/express';
import contract from '@intake24/common/contracts';
import { AsServedImage, AsServedSet, Category, CategoryCategory, CategoryLocal, CategoryPortionSizeMethod, Food, FoodCategory, FoodGroup, FoodLocal, FoodNutrient, FoodPortionSizeMethod, FoodsLocale, NutrientTable, NutrientTableRecord, NutrientTableRecordNutrient, Op, ProcessedImage } from '@intake24/db';

export function sync() {
  return initServer().router(contract.sync, {
    foods: async ({ body }) => {
      // Build an array of { code, version } pairs for the query
      const wherePairs = body.map(({ code, version }) => ({ code, version: version === '-' ? undefined : version }));
      const foods = await Food.findAll({
        // attributes: ['code', 'name', 'foodGroupId', 'version'],
        where: {
          [Op.or]: wherePairs.map(({ code, version }) => ({ code, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foods };
    },
    categories: async ({ body }) => {
      // Build an array of { code, version } pairs for the query
      const wherePairs = body.map(({ code, version }) => ({ code, version: version === '-' ? undefined : version }));
      const foods = await Category.findAll({
        where: {
          [Op.or]: wherePairs.map(({ code, version }) => ({ code, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foods };
    },
    categoryCategories: async ({ body }) => {
      // Build an array of { subcategoryCode, categoryCode, version } triples for the query
      const wherePairs = body.map(({ categoryCode, version }) => ({ categoryCode, version: version === '-' ? undefined : version }));
      const categoryCategories = await CategoryCategory.findAll({
        where: {
          [Op.or]: wherePairs.map(({ categoryCode, version }) => ({ categoryCode, ...(version && { version }) })),
        },
      });

      return { status: 200, body: categoryCategories };
    },
    categoryPortionSizeMethods: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const categoryPortionSizeMethods = await CategoryPortionSizeMethod.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: categoryPortionSizeMethods };
    },
    categoryLocals: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const categoryLocals = await CategoryLocal.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: categoryLocals };
    },
    foodLocals: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const foodLocals = await FoodLocal.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foodLocals };
    },
    foodGroups: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const foodGroups = await FoodGroup.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foodGroups };
    },
    foodCategories: async ({ body }) => {
      // Build an array of { foodCode, version } pairs for the query
      const wherePairs = body.map(({ foodCode, version }) => ({ foodCode, version: version === '-' ? undefined : version }));
      const foodCategories = await FoodCategory.findAll({
        where: {
          [Op.or]: wherePairs.map(({ foodCode, version }) => ({ foodCode, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foodCategories };
    },
    foodLocales: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const foodLocales = await FoodsLocale.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foodLocales };
    },
    foodPortionSizeMethods: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const foodPortionSizeMethods = await FoodPortionSizeMethod.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foodPortionSizeMethods };
    },
    foodNutrients: async ({ body }) => {
      // Build an array of { foodLocalId, version } pairs for the query
      const wherePairs = body.map(({ foodLocalId, version }) => ({ foodLocalId, version: version === '-' ? undefined : version }));
      const foodNutrients = await FoodNutrient.findAll({
        where: {
          [Op.or]: wherePairs.map(({ foodLocalId, version }) => ({ foodLocalId, ...(version && { version }) })),
        },
      });

      return { status: 200, body: foodNutrients };
    },
    nutrientTables: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const nutrientTables = await NutrientTable.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: nutrientTables };
    },
    nutrientTableRecords: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const nutrientTableRecords = await NutrientTableRecord.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: nutrientTableRecords };
    },
    nutrientTableRecordNutrients: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const nutrientTableRecordNutrients = await NutrientTableRecordNutrient.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: nutrientTableRecordNutrients };
    },
    asServedSets: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const asServedSets = await AsServedSet.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: asServedSets };
    },
    asServedImages: async ({ body }) => {
      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const asServedImages = await AsServedImage.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      return { status: 200, body: asServedImages };
    },
    processedImages: async ({ req, body }) => {
      const { imageStoreService } = req.scope.cradle;

      // Build an array of { id, version } pairs for the query
      const wherePairs = body.map(({ id, version }) => ({ id, version: version === '-' ? undefined : version }));
      const processedImages = await ProcessedImage.findAll({
        where: {
          [Op.or]: wherePairs.map(({ id, version }) => ({ id, ...(version && { version }) })),
        },
      });

      const response = await Promise.all(processedImages.map(async img => ({
        ...img.get(),
        path: {
          as_served: {
            selection: await imageStoreService.getImageUrl(img.path, 'as_served', 'selection', 86400), // 1 day
            main: await imageStoreService.getImageUrl(img.path, 'as_served', 'main', 86400),
            thumbnail: await imageStoreService.getImageUrl(img.path, 'as_served', 'thumbnail', 86400),
          },
          guide: {
            selection: await imageStoreService.getImageUrl(img.path, 'guide', 'selection', 86400),
            main: await imageStoreService.getImageUrl(img.path, 'guide', 'main', 86400),
            thumbnail: await imageStoreService.getImageUrl(img.path, 'guide', 'thumbnail', 86400),
          },
        },
      })));

      return { status: 200, body: response };
    },
  });
};
