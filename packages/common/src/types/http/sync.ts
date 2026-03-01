import { z } from 'zod';

export const syncFoodParam = z.object({
  code: z.string(),
  version: z.string(),
});

export type SyncFoodParam = z.infer<typeof syncFoodParam>;

export const syncFoodResponse = z.object({
  code: z.string().optional(),
  name: z.string().optional(),
  foodGroupId: z.string().optional(),
  version: z.string().optional(),
});

export type SyncFoodResponse = z.infer<typeof syncFoodResponse>;

export const syncCategoryParam = z.object({
  code: z.string(),
  version: z.string(),
});

export type SyncCategoryParam = z.infer<typeof syncCategoryParam>;

export const syncCategoryResponse = z.object({
  code: z.string().optional(),
  name: z.string().optional(),
  isHidden: z.boolean().optional(),
  version: z.string().optional(),
  id: z.number().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncCategoryResponse = z.infer<typeof syncCategoryResponse>;

export const syncCategoryCategoryParam = z.object({
  categoryCode: z.string(),
  version: z.string(),
});

export type SyncCategoryCategoryParam = z.infer<typeof syncCategoryCategoryParam>;

export const syncCategoryCategoryResponse = z.object({
  subcategoryCode: z.string().optional(),
  categoryCode: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncCategoryCategoryResponse = z.infer<typeof syncCategoryCategoryResponse>;

export const syncCategoryPortionSizeMethodParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncCategoryPortionSizeMethodParam = z.infer<typeof syncCategoryPortionSizeMethodParam>;

export const syncCategoryPortionSizeMethodResponse = z.object({
  id: z.string(),
  categoryLocalId: z.string(),
  method: z.enum(['as-served', 'cereal', 'direct-weight', 'drink-scale', 'guide-image', 'milk-in-a-hot-drink', 'milk-on-cereal', 'parent-food-portion', 'pizza', 'pizza-v2', 'recipe-builder', 'standard-portion', 'unknown']),
  description: z.string(),
  useForRecipes: z.boolean(),
  conversionFactor: z.number(),
  orderBy: z.string(),
  parameters: z.record(z.string(), z.unknown()),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncCategoryPortionSizeMethodResponse = z.infer<typeof syncCategoryPortionSizeMethodResponse>;

export const syncCategoryLocalParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncCategoryLocalParam = z.infer<typeof syncCategoryLocalParam>;

export const syncCategoryLocalResponse = z.object({
  id: z.string(),
  categoryCode: z.string(),
  localeId: z.string(),
  name: z.string(),
  simpleName: z.string(),
  tags: z.array(z.string()),
  version: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncCategoryLocalResponse = z.infer<typeof syncCategoryLocalResponse>;

export const syncFoodLocalParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncFoodLocalParam = z.infer<typeof syncFoodLocalParam>;

export const syncFoodLocalResponse = z.object({
  id: z.string(),
  foodCode: z.string(),
  localeId: z.string(),
  name: z.string(),
  simpleName: z.string().nullable(),
  tags: z.array(z.string()),
  version: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodLocalResponse = z.infer<typeof syncFoodLocalResponse>;

export const syncFoodGroupParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncFoodGroupParam = z.infer<typeof syncFoodGroupParam>;

export const syncFoodGroupResponse = z.object({
  id: z.string(),
  name: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncFoodGroupResponse = z.infer<typeof syncFoodGroupResponse>;

export const syncFoodCategoryParam = z.object({
  foodCode: z.string(),
  version: z.string(),
});

export type SyncFoodCategoryParam = z.infer<typeof syncFoodCategoryParam>;

export const syncFoodCategoryResponse = z.object({
  foodCode: z.string(),
  categoryCode: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncFoodCategoryResponse = z.infer<typeof syncFoodCategoryResponse>;

export const syncFoodLocaleParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncFoodLocaleParam = z.infer<typeof syncFoodLocaleParam>;

export const syncFoodLocaleResponse = z.object({
  id: z.string(),
  englishName: z.string(),
  localName: z.string(),
  respondentLanguageId: z.string(),
  adminLanguageId: z.string(),
  countryFlagCode: z.string(),
  prototypeLocaleId: z.string().nullable(),
  textDirection: z.enum(['ltr', 'rtl']),
  foodIndexEnabled: z.boolean(),
  foodIndexLanguageBackendId: z.string().nullable(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncFoodLocaleResponse = z.infer<typeof syncFoodLocaleResponse>;

export const syncFoodPortionSizeMethodParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncFoodPortionSizeMethodParam = z.infer<typeof syncFoodPortionSizeMethodParam>;

export const syncFoodPortionSizeMethodResponse = z.object({
  id: z.string(),
  foodLocalId: z.string(),
  method: z.enum(['as-served', 'cereal', 'direct-weight', 'drink-scale', 'guide-image', 'milk-in-a-hot-drink', 'milk-on-cereal', 'parent-food-portion', 'pizza', 'pizza-v2', 'recipe-builder', 'standard-portion', 'unknown']),
  description: z.string(),
  useForRecipes: z.boolean(),
  conversionFactor: z.number(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncFoodPortionSizeMethodResponse = z.infer<typeof syncFoodPortionSizeMethodResponse>;

export const syncFoodNutrientParam = z.object({
  foodLocalId: z.string(),
  version: z.string(),
});

export type SyncFoodNutrientParam = z.infer<typeof syncFoodNutrientParam>;

export const syncFoodNutrientResponse = z.object({
  foodLocalId: z.string(),
  nutrientTableRecordId: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncFoodNutrientResponse = z.infer<typeof syncFoodNutrientResponse>;

export const syncNutrientTableParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncNutrientTableParam = z.infer<typeof syncNutrientTableParam>;

export const syncNutrientTableResponse = z.object({
  id: z.string(),
  description: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncNutrientTableResponse = z.infer<typeof syncNutrientTableResponse>;

export const syncNutrientTableRecordParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncNutrientTableRecordParam = z.infer<typeof syncNutrientTableRecordParam>;

export const syncNutrientTableRecordResponse = z.object({
  id: z.string(),
  nutrientTableId: z.string(),
  nutrientTableRecordId: z.string(),
  name: z.string(),
  localName: z.string().nullable(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncNutrientTableRecordResponse = z.infer<typeof syncNutrientTableRecordResponse>;

export const syncNutrientTableRecordNutrientParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncNutrientTableRecordNutrientParam = z.infer<typeof syncNutrientTableRecordNutrientParam>;

export const syncNutrientTableRecordNutrientResponse = z.object({
  id: z.string(),
  nutrientTableRecordId: z.string(),
  nutrientTypeId: z.string(),
  unitsPer100g: z.number(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncNutrientTableRecordNutrientResponse = z.infer<typeof syncNutrientTableRecordNutrientResponse>;

export const syncAsServedSetParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncAsServedSetParam = z.infer<typeof syncAsServedSetParam>;

export const syncAsServedSetResponse = z.object({
  id: z.string(),
  description: z.string(),
  selectionImageId: z.string(),
  label: z.record(z.string(), z.string().nullable()),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncAsServedSetResponse = z.infer<typeof syncAsServedSetResponse>;

export const syncAsServedImageParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncAsServedImageParam = z.infer<typeof syncAsServedImageParam>;

export const syncAsServedImageResponse = z.object({
  id: z.string(),
  weight: z.number(),
  asServedSetId: z.string(),
  imageId: z.string(),
  thumbnailImageId: z.string(),
  label: z.record(z.string(), z.string().nullable()),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncAsServedImageResponse = z.infer<typeof syncAsServedImageResponse>;

export const syncProcessedImageParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncProcessedImageParam = z.infer<typeof syncProcessedImageParam>;

export const syncProcessedImageResponse = z.object({
  id: z.string(),
  path: z.object({
    as_served: z.object({
      selection: z.string(),
      main: z.string(),
      thumbnail: z.string(),
    }),
    guide: z.object({
      selection: z.string(),
      main: z.string(),
      thumbnail: z.string(),
    }),
  }),
  sourceId: z.string(),
  purpose: z.number(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncProcessedImageResponse = z.infer<typeof syncProcessedImageResponse>;
