import { initContract } from '@ts-rest/core';
import { entityEnum, syncAsServedImageParam, syncAsServedImageResponse, syncAsServedSetParam, syncAsServedSetResponse, syncCategoryCategoryParam, syncCategoryCategoryResponse, syncCategoryLocalParam, syncCategoryLocalResponse, syncCategoryParam, syncCategoryPortionSizeMethodParam, syncCategoryPortionSizeMethodResponse, syncCategoryResponse, syncFoodCategoryParam, syncFoodCategoryResponse, syncFoodGroupParam, syncFoodGroupResponse, syncFoodLocaleParam, syncFoodLocaleResponse, syncFoodLocalParam, syncFoodLocalResponse, syncFoodNutrientParam, syncFoodNutrientResponse, syncFoodParam, syncFoodPortionSizeMethodParam, syncFoodPortionSizeMethodResponse, syncFoodResponse, syncNutrientTableParam, syncNutrientTableRecordNutrientParam, syncNutrientTableRecordNutrientResponse, syncNutrientTableRecordParam, syncNutrientTableRecordResponse, syncNutrientTableResponse, syncProcessedImageParam, syncProcessedImageResponse, syncVersionsQuery, syncVersionsResponse } from '../types/http';

export const sync = initContract().router({
  entities: {
    method: 'GET',
    path: '/sync/entities',
    responses: {
      200: entityEnum.array(),
    },
  },
  versions: {
    method: 'POST',
    path: '/sync/versions',
    body: syncVersionsQuery,
    responses: {
      200: syncVersionsResponse,
    },
  },
  foods: {
    method: 'POST',
    path: '/sync/foods',
    body: syncFoodParam.array(),
    responses: {
      200: syncFoodResponse.array(),
    },
    summary: 'Food list sync',
    description: 'Returns a list of foods with their code, name, food group id and version. This endpoint is used for syncing the food database on the client.',
  },
  categories: {
    method: 'POST',
    path: '/sync/categories',
    body: syncCategoryParam.array(),
    responses: {
      200: syncCategoryResponse.array(),
    },
    summary: 'Category list sync',
    description: 'Returns a list of categories with their code, name, isHidden flag and version. This endpoint is used for syncing the category database on the client.',
  },
  categoryCategories: {
    method: 'POST',
    path: '/sync/category-categories',
    body: syncCategoryCategoryParam.array(),
    responses: {
      200: syncCategoryCategoryResponse.array(),
    },
    summary: 'Category category list sync',
    description: 'Returns a list of category categories with their subcategory code, category code, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the category category database on the client.',
  },
  categoryPortionSizeMethods: {
    method: 'POST',
    path: '/sync/category-portion-size-methods',
    body: syncCategoryPortionSizeMethodParam.array(),
    responses: {
      200: syncCategoryPortionSizeMethodResponse.array(),
    },
    summary: 'Category portion size method list sync',
    description: 'Returns a list of category portion size methods with their id, category code, method, description, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the category portion size method database on the client.',
  },
  categoryLocals: {
    method: 'POST',
    path: '/sync/category-locals',
    body: syncCategoryLocalParam.array(),
    responses: {
      200: syncCategoryLocalResponse.array(),
    },
    summary: 'Category local list sync',
    description: 'Returns a list of category locals with their code, name, simple name, tags and version. This endpoint is used for syncing the category local database on the client.',
  },
  foodLocals: {
    method: 'POST',
    path: '/sync/food-locals',
    body: syncFoodLocalParam.array(),
    responses: {
      200: syncFoodLocalResponse.array(),
    },
    summary: 'Food local list sync',
    description: 'Returns a list of food locals with their code, name, simple name, alt names, tags and version. This endpoint is used for syncing the food local database on the client.',
  },
  foodGroups: {
    method: 'POST',
    path: '/sync/food-groups',
    body: syncFoodGroupParam.array(),
    responses: {
      200: syncFoodGroupResponse.array(),
    },
    summary: 'Food group list sync',
    description: 'Returns a list of food groups with their id, name, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the food group database on the client.',
  },
  foodCategories: {
    method: 'POST',
    path: '/sync/food-categories',
    body: syncFoodCategoryParam.array(),
    responses: {
      200: syncFoodCategoryResponse.array(),
    },
    summary: 'Food category list sync',
    description: 'Returns a list of food categories with their food code, category code, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the food category database on the client.',
  },
  foodLocales: {
    method: 'POST',
    path: '/sync/food-locales',
    body: syncFoodLocaleParam.array(),
    responses: {
      200: syncFoodLocaleResponse.array(),
    },
    summary: 'Food locale list sync',
    description: 'Returns a list of food locales with their id, name, simple name, alt names, tags and version. This endpoint is used for syncing the food locale database on the client.',
  },
  foodPortionSizeMethods: {
    method: 'POST',
    path: '/sync/food-portion-size-methods',
    body: syncFoodPortionSizeMethodParam.array(),
    responses: {
      200: syncFoodPortionSizeMethodResponse.array(),
    },
    summary: 'Food portion size method list sync',
    description: 'Returns a list of food portion size methods with their id, food local id, method, description, use for recipes flag, conversion factor, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the food portion size method database on the client.',
  },
  foodNutrients: {
    method: 'POST',
    path: '/sync/food-nutrients',
    body: syncFoodNutrientParam.array(),
    responses: {
      200: syncFoodNutrientResponse.array(),
    },
    summary: 'Food nutrient list sync',
    description: 'Returns a list of food nutrients with their food local id, nutrient table record id, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the food nutrient database on the client.',
  },
  nutrientTables: {
    method: 'POST',
    path: '/sync/nutrient-tables',
    body: syncNutrientTableParam.array(),
    responses: {
      200: syncNutrientTableResponse.array(),
    },
    summary: 'Nutrient table list sync',
    description: 'Returns a list of nutrient tables with their id, description, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the nutrient table database on the client.',
  },
  nutrientTableRecords: {
    method: 'POST',
    path: '/sync/nutrient-table-records',
    body: syncNutrientTableRecordParam.array(),
    responses: {
      200: syncNutrientTableRecordResponse.array(),
    },
    summary: 'Nutrient table record list sync',
    description: 'Returns a list of nutrient table records with their id, nutrient table id, name, local name, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the nutrient table record database on the client.',
  },
  nutrientTableRecordNutrients: {
    method: 'POST',
    path: '/sync/nutrient-table-record-nutrients',
    body: syncNutrientTableRecordNutrientParam.array(),
    responses: {
      200: syncNutrientTableRecordNutrientResponse.array(),
    },
    summary: 'Nutrient table record nutrient list sync',
    description: 'Returns a list of nutrient table record nutrients with their id, nutrient table record id, nutrient type id, units per 100g, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the nutrient table record nutrient database on the client.',
  },
  asServedSets: {
    method: 'POST',
    path: '/sync/as-served-set',
    body: syncAsServedSetParam.array(),
    responses: {
      200: syncAsServedSetResponse.array(),
    },
    summary: 'As served set sync',
    description: 'Returns a list of processed images with their id, path, source id, purpose, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the as served set database on the client.',
  },
  asServedImages: {
    method: 'POST',
    path: '/sync/as-served-images',
    body: syncAsServedImageParam.array(),
    responses: {
      200: syncAsServedImageResponse.array(),
    },
    summary: 'As served image list sync',
    description: 'Returns a list of as served images with their id, path, source id, purpose, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the as served image database on the client.',
  },
  processedImages: {
    method: 'POST',
    path: '/sync/processed-images',
    body: syncProcessedImageParam.array(),
    responses: {
      200: syncProcessedImageResponse.array(),
    },
    summary: 'Processed image list sync',
    description: 'Returns a list of processed images with their id, path, source id, purpose, createdAt, updatedAt, deletedAt and version. This endpoint is used for syncing the processed image database on the client.',
  },
});
