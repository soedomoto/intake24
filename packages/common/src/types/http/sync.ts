import { z } from 'zod';

type CamelToSnakeCase<S extends string> =
  S extends `${infer T}${infer U}`
    ? `${T extends Uppercase<T> ? '_' : ''}${Lowercase<T>}${CamelToSnakeCase<U>}`
    : S;

// Food-related responses

export const syncFoodAsServedImageResponse = z.object({
  id: z.string(),
  weight: z.number().optional(),
  asServedSetId: z.string().optional(),
  imageId: z.string().optional(),
  thumbnailImageId: z.string().optional(),
  label: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodAsServedImageResponse = z.infer<typeof syncFoodAsServedImageResponse>;

export type SyncFoodAsServedImageResponseSnake = {
  [K in keyof SyncFoodAsServedImageResponse as CamelToSnakeCase<K & string>]: SyncFoodAsServedImageResponse[K];
};

export const syncFoodAsServedSetResponse = z.object({
  id: z.string(),
  description: z.string().optional(),
  selectionImageId: z.string().optional(),
  label: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodAsServedSetResponse = z.infer<typeof syncFoodAsServedSetResponse>;

export type SyncFoodAsServedSetResponseSnake = {
  [K in keyof SyncFoodAsServedSetResponse as CamelToSnakeCase<K & string>]: SyncFoodAsServedSetResponse[K];
};

export const syncFoodAssociatedFoodResponse = z.object({
  id: z.string(),
  foodCode: z.string().optional(),
  localeId: z.string().optional(),
  associatedFoodCode: z.string().optional(),
  associatedCategoryCode: z.string().optional(),
  text: z.string().optional(),
  linkAsMain: z.boolean().optional(),
  multiple: z.boolean().optional(),
  genericName: z.string().optional(),
  orderBy: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodAssociatedFoodResponse = z.infer<typeof syncFoodAssociatedFoodResponse>;

export type SyncFoodAssociatedFoodResponseSnake = {
  [K in keyof SyncFoodAssociatedFoodResponse as CamelToSnakeCase<K & string>]: SyncFoodAssociatedFoodResponse[K];
};

export const syncFoodAttributeDefaultsResponse = z.object({
  id: z.string(),
  sameAsBeforeOption: z.boolean().optional(),
  readyMealOption: z.boolean().optional(),
  reasonableAmount: z.number().optional(),
  useInRecipes: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodAttributeDefaultsResponse = z.infer<typeof syncFoodAttributeDefaultsResponse>;

export type SyncFoodAttributeDefaultsResponseSnake = {
  [K in keyof SyncFoodAttributeDefaultsResponse as CamelToSnakeCase<K & string>]: SyncFoodAttributeDefaultsResponse[K];
};

export const syncFoodBrandResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  foodCode: z.string().optional(),
  localeId: z.string().optional(),
  name: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodBrandResponse = z.infer<typeof syncFoodBrandResponse>;

export type SyncFoodBrandResponseSnake = {
  [K in keyof SyncFoodBrandResponse as CamelToSnakeCase<K & string>]: SyncFoodBrandResponse[K];
};

export const syncFoodCategoryAttributeResponse = z.object({
  id: z.string(),
  categoryCode: z.string().optional(),
  sameAsBeforeOption: z.boolean().optional(),
  readyMealOption: z.boolean().optional(),
  reasonableAmount: z.number().optional(),
  useInRecipes: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodCategoryAttributeResponse = z.infer<typeof syncFoodCategoryAttributeResponse>;

export type SyncFoodCategoryAttributeResponseSnake = {
  [K in keyof SyncFoodCategoryAttributeResponse as CamelToSnakeCase<K & string>]: SyncFoodCategoryAttributeResponse[K];
};

export const syncFoodCategoryCategoryResponse = z.object({
  subcategoryCode: z.string().optional(),
  categoryCode: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodCategoryCategoryResponse = z.infer<typeof syncFoodCategoryCategoryResponse>;

export type SyncFoodCategoryCategoryResponseSnake = {
  [K in keyof SyncFoodCategoryCategoryResponse as CamelToSnakeCase<K & string>]: SyncFoodCategoryCategoryResponse[K];
};

export const syncFoodCategoryLocalResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  categoryCode: z.string().optional(),
  localeId: z.string().optional(),
  name: z.string().optional(),
  simpleName: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodCategoryLocalResponse = z.infer<typeof syncFoodCategoryLocalResponse>;

export type SyncFoodCategoryLocalResponseSnake = {
  [K in keyof SyncFoodCategoryLocalResponse as CamelToSnakeCase<K & string>]: SyncFoodCategoryLocalResponse[K];
};

export const syncFoodCategoryPortionSizeMethodResponse = z.object({
  id: z.string(),
  categoryLocalId: z.string().optional(),
  method: z.string().optional(),
  description: z.string().optional(),
  useForRecipes: z.boolean().optional(),
  conversionFactor: z.number().optional(),
  orderBy: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  parameters: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodCategoryPortionSizeMethodResponse = z.infer<typeof syncFoodCategoryPortionSizeMethodResponse>;

export type SyncFoodCategoryPortionSizeMethodResponseSnake = {
  [K in keyof SyncFoodCategoryPortionSizeMethodResponse as CamelToSnakeCase<K & string>]: SyncFoodCategoryPortionSizeMethodResponse[K];
};

export const syncFoodCategoryResponse = z.object({
  code: z.string(),
  name: z.string().optional(),
  isHidden: z.boolean().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodCategoryResponse = z.infer<typeof syncFoodCategoryResponse>;

export type SyncFoodCategoryResponseSnake = {
  [K in keyof SyncFoodCategoryResponse as CamelToSnakeCase<K & string>]: SyncFoodCategoryResponse[K];
};

export const syncFoodDrinkwareScaleV2Response = z.object({
  id: z.string(),
  drinkwareSetId: z.string().optional(),
  choiceId: z.string().optional(),
  baseImageId: z.string().optional(),
  label: z.string().optional(),
  outlineCoordinates: z.string().optional(),
  volumeSamples: z.string().optional(),
  volumeSamplesNormalised: z.string().optional(),
  volumeMethod: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodDrinkwareScaleV2Response = z.infer<typeof syncFoodDrinkwareScaleV2Response>;

export type SyncFoodDrinkwareScaleV2ResponseSnake = {
  [K in keyof SyncFoodDrinkwareScaleV2Response as CamelToSnakeCase<K & string>]: SyncFoodDrinkwareScaleV2Response[K];
};

export const syncFoodDrinkwareScaleResponse = z.object({
  id: z.string(),
  drinkwareSetId: z.string().optional(),
  width: z.number().optional(),
  height: z.number().optional(),
  emptyLevel: z.number().optional(),
  fullLevel: z.number().optional(),
  choiceId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  baseImageUrl: z.string().optional(),
  overlayImageUrl: z.string().optional(),
  label: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodDrinkwareScaleResponse = z.infer<typeof syncFoodDrinkwareScaleResponse>;

export type SyncFoodDrinkwareScaleResponseSnake = {
  [K in keyof SyncFoodDrinkwareScaleResponse as CamelToSnakeCase<K & string>]: SyncFoodDrinkwareScaleResponse[K];
};

export const syncFoodDrinkwareSetResponse = z.object({
  id: z.string(),
  description: z.string().optional(),
  imageMapId: z.string().optional(),
  version: z.string().optional(),
  label: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodDrinkwareSetResponse = z.infer<typeof syncFoodDrinkwareSetResponse>;

export type SyncFoodDrinkwareSetResponseSnake = {
  [K in keyof SyncFoodDrinkwareSetResponse as CamelToSnakeCase<K & string>]: SyncFoodDrinkwareSetResponse[K];
};

export const syncFoodDrinkwareVolumeSampleResponse = z.object({
  id: z.string(),
  drinkwareScaleId: z.string().optional(),
  fill: z.number().optional(),
  volume: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodDrinkwareVolumeSampleResponse = z.infer<typeof syncFoodDrinkwareVolumeSampleResponse>;

export type SyncFoodDrinkwareVolumeSampleResponseSnake = {
  [K in keyof SyncFoodDrinkwareVolumeSampleResponse as CamelToSnakeCase<K & string>]: SyncFoodDrinkwareVolumeSampleResponse[K];
};

export const syncFoodFoodAttributeResponse = z.object({
  id: z.string(),
  foodCode: z.string().optional(),
  sameAsBeforeOption: z.boolean().optional(),
  readyMealOption: z.boolean().optional(),
  reasonableAmount: z.number().optional(),
  useInRecipes: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodAttributeResponse = z.infer<typeof syncFoodFoodAttributeResponse>;

export type SyncFoodFoodAttributeResponseSnake = {
  [K in keyof SyncFoodFoodAttributeResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodAttributeResponse[K];
};

export const syncFoodFoodCategoryResponse = z.object({
  foodCode: z.string(),
  categoryCode: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodCategoryResponse = z.infer<typeof syncFoodFoodCategoryResponse>;

export type SyncFoodFoodCategoryResponseSnake = {
  [K in keyof SyncFoodFoodCategoryResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodCategoryResponse[K];
};

export const syncFoodFoodGroupLocalResponse = z.object({
  id: z.string(),
  foodGroupId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  localeId: z.string().optional(),
  name: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodGroupLocalResponse = z.infer<typeof syncFoodFoodGroupLocalResponse>;

export type SyncFoodFoodGroupLocalResponseSnake = {
  [K in keyof SyncFoodFoodGroupLocalResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodGroupLocalResponse[K];
};

export const syncFoodFoodGroupResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  name: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodGroupResponse = z.infer<typeof syncFoodFoodGroupResponse>;

export type SyncFoodFoodGroupResponseSnake = {
  [K in keyof SyncFoodFoodGroupResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodGroupResponse[K];
};

export const syncFoodFoodLocalListResponse = z.object({
  foodCode: z.string().optional(),
  localeId: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodLocalListResponse = z.infer<typeof syncFoodFoodLocalListResponse>;

export type SyncFoodFoodLocalListResponseSnake = {
  [K in keyof SyncFoodFoodLocalListResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodLocalListResponse[K];
};

export const syncFoodFoodLocalResponse = z.object({
  id: z.string(),
  foodCode: z.string().optional(),
  localeId: z.string().optional(),
  name: z.string().optional(),
  simpleName: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodLocalResponse = z.infer<typeof syncFoodFoodLocalResponse>;

export type SyncFoodFoodLocalResponseSnake = {
  [K in keyof SyncFoodFoodLocalResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodLocalResponse[K];
};

export const syncFoodFoodNutrientResponse = z.object({
  foodLocalId: z.string().optional(),
  nutrientTableRecordId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodNutrientResponse = z.infer<typeof syncFoodFoodNutrientResponse>;

export type SyncFoodFoodNutrientResponseSnake = {
  [K in keyof SyncFoodFoodNutrientResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodNutrientResponse[K];
};

export const syncFoodFoodPortionSizeMethodResponse = z.object({
  id: z.string(),
  foodLocalId: z.string().optional(),
  method: z.string().optional(),
  description: z.string().optional(),
  useForRecipes: z.boolean().optional(),
  conversionFactor: z.number().optional(),
  orderBy: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  parameters: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodPortionSizeMethodResponse = z.infer<typeof syncFoodFoodPortionSizeMethodResponse>;

export type SyncFoodFoodPortionSizeMethodResponseSnake = {
  [K in keyof SyncFoodFoodPortionSizeMethodResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodPortionSizeMethodResponse[K];
};

export const syncFoodFoodThumbnailImageResponse = z.object({
  id: z.string(),
  foodLocalId: z.string().optional(),
  imageId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodThumbnailImageResponse = z.infer<typeof syncFoodFoodThumbnailImageResponse>;

export type SyncFoodFoodThumbnailImageResponseSnake = {
  [K in keyof SyncFoodFoodThumbnailImageResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodThumbnailImageResponse[K];
};

export const syncFoodFoodResponse = z.object({
  code: z.string(),
  name: z.string().optional(),
  foodGroupId: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodFoodResponse = z.infer<typeof syncFoodFoodResponse>;

export type SyncFoodFoodResponseSnake = {
  [K in keyof SyncFoodFoodResponse as CamelToSnakeCase<K & string>]: SyncFoodFoodResponse[K];
};

export const syncFoodGuideImageObjectResponse = z.object({
  id: z.string(),
  guideImageId: z.string().optional(),
  weight: z.number().optional(),
  imageMapObjectId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  label: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodGuideImageObjectResponse = z.infer<typeof syncFoodGuideImageObjectResponse>;

export type SyncFoodGuideImageObjectResponseSnake = {
  [K in keyof SyncFoodGuideImageObjectResponse as CamelToSnakeCase<K & string>]: SyncFoodGuideImageObjectResponse[K];
};

export const syncFoodGuideImageResponse = z.object({
  id: z.string(),
  description: z.string().optional(),
  imageMapId: z.string().optional(),
  selectionImageId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  label: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodGuideImageResponse = z.infer<typeof syncFoodGuideImageResponse>;

export type SyncFoodGuideImageResponseSnake = {
  [K in keyof SyncFoodGuideImageResponse as CamelToSnakeCase<K & string>]: SyncFoodGuideImageResponse[K];
};

export const syncFoodImageMapObjectResponse = z.object({
  id: z.string(),
  imageMapId: z.string().optional(),
  description: z.string().optional(),
  navigationIndex: z.number().optional(),
  outlineCoordinates: z.string().optional(),
  overlayImageId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  label: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodImageMapObjectResponse = z.infer<typeof syncFoodImageMapObjectResponse>;

export type SyncFoodImageMapObjectResponseSnake = {
  [K in keyof SyncFoodImageMapObjectResponse as CamelToSnakeCase<K & string>]: SyncFoodImageMapObjectResponse[K];
};

export const syncFoodImageMapResponse = z.object({
  id: z.string(),
  description: z.string().optional(),
  baseImageId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  label: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodImageMapResponse = z.infer<typeof syncFoodImageMapResponse>;

export type SyncFoodImageMapResponseSnake = {
  [K in keyof SyncFoodImageMapResponse as CamelToSnakeCase<K & string>]: SyncFoodImageMapResponse[K];
};

export const syncFoodLocaleResponse = z.object({
  id: z.string(),
  englishName: z.string().optional(),
  localName: z.string().optional(),
  respondentLanguageId: z.string().optional(),
  adminLanguageId: z.string().optional(),
  countryFlagCode: z.string().optional(),
  prototypeLocaleId: z.string().optional(),
  textDirection: z.string().optional(),
  foodIndexEnabled: z.boolean().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  foodIndexLanguageBackendId: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodLocaleResponse = z.infer<typeof syncFoodLocaleResponse>;

export type SyncFoodLocaleResponseSnake = {
  [K in keyof SyncFoodLocaleResponse as CamelToSnakeCase<K & string>]: SyncFoodLocaleResponse[K];
};

export const syncFoodNutrientTableCsvMappingFieldResponse = z.object({
  id: z.string(),
  nutrientTableId: z.string().optional(),
  fieldName: z.string().optional(),
  columnOffset: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTableCsvMappingFieldResponse = z.infer<typeof syncFoodNutrientTableCsvMappingFieldResponse>;

export type SyncFoodNutrientTableCsvMappingFieldResponseSnake = {
  [K in keyof SyncFoodNutrientTableCsvMappingFieldResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTableCsvMappingFieldResponse[K];
};

export const syncFoodNutrientTableCsvMappingNutrientResponse = z.object({
  id: z.string(),
  nutrientTableId: z.string().optional(),
  nutrientTypeId: z.string().optional(),
  columnOffset: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTableCsvMappingNutrientResponse = z.infer<typeof syncFoodNutrientTableCsvMappingNutrientResponse>;

export type SyncFoodNutrientTableCsvMappingNutrientResponseSnake = {
  [K in keyof SyncFoodNutrientTableCsvMappingNutrientResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTableCsvMappingNutrientResponse[K];
};

export const syncFoodNutrientTableCsvMappingResponse = z.object({
  nutrientTableId: z.string().optional(),
  rowOffset: z.number().optional(),
  idColumnOffset: z.number().optional(),
  descriptionColumnOffset: z.number().optional(),
  localDescriptionColumnOffset: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTableCsvMappingResponse = z.infer<typeof syncFoodNutrientTableCsvMappingResponse>;

export type SyncFoodNutrientTableCsvMappingResponseSnake = {
  [K in keyof SyncFoodNutrientTableCsvMappingResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTableCsvMappingResponse[K];
};

export const syncFoodNutrientTableRecordFieldResponse = z.object({
  id: z.string(),
  nutrientTableRecordId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  name: z.string().optional(),
  value: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTableRecordFieldResponse = z.infer<typeof syncFoodNutrientTableRecordFieldResponse>;

export type SyncFoodNutrientTableRecordFieldResponseSnake = {
  [K in keyof SyncFoodNutrientTableRecordFieldResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTableRecordFieldResponse[K];
};

export const syncFoodNutrientTableRecordNutrientResponse = z.object({
  id: z.string(),
  nutrientTableRecordId: z.string().optional(),
  nutrientTypeId: z.string().optional(),
  unitsPer100g: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTableRecordNutrientResponse = z.infer<typeof syncFoodNutrientTableRecordNutrientResponse>;

export type SyncFoodNutrientTableRecordNutrientResponseSnake = {
  [K in keyof SyncFoodNutrientTableRecordNutrientResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTableRecordNutrientResponse[K];
};

export const syncFoodNutrientTableRecordResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  nutrientTableId: z.string().optional(),
  nutrientTableRecordId: z.string().optional(),
  name: z.string().optional(),
  localName: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTableRecordResponse = z.infer<typeof syncFoodNutrientTableRecordResponse>;

export type SyncFoodNutrientTableRecordResponseSnake = {
  [K in keyof SyncFoodNutrientTableRecordResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTableRecordResponse[K];
};

export const syncFoodNutrientTableResponse = z.object({
  id: z.string(),
  version: z.string().optional(),
  description: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTableResponse = z.infer<typeof syncFoodNutrientTableResponse>;

export type SyncFoodNutrientTableResponseSnake = {
  [K in keyof SyncFoodNutrientTableResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTableResponse[K];
};

export const syncFoodNutrientTypeInKcalResponse = z.object({
  id: z.string(),
  nutrientTypeId: z.string().optional(),
  kcalPerUnit: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTypeInKcalResponse = z.infer<typeof syncFoodNutrientTypeInKcalResponse>;

export type SyncFoodNutrientTypeInKcalResponseSnake = {
  [K in keyof SyncFoodNutrientTypeInKcalResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTypeInKcalResponse[K];
};

export const syncFoodNutrientTypeResponse = z.object({
  id: z.string(),
  description: z.string().optional(),
  unitId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientTypeResponse = z.infer<typeof syncFoodNutrientTypeResponse>;

export type SyncFoodNutrientTypeResponseSnake = {
  [K in keyof SyncFoodNutrientTypeResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientTypeResponse[K];
};

export const syncFoodNutrientUnitResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  description: z.string().optional(),
  symbol: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodNutrientUnitResponse = z.infer<typeof syncFoodNutrientUnitResponse>;

export type SyncFoodNutrientUnitResponseSnake = {
  [K in keyof SyncFoodNutrientUnitResponse as CamelToSnakeCase<K & string>]: SyncFoodNutrientUnitResponse[K];
};

export const syncFoodPhysicalActivityLevelResponse = z.object({
  id: z.string(),
  name: z.string().optional(),
  coefficient: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodPhysicalActivityLevelResponse = z.infer<typeof syncFoodPhysicalActivityLevelResponse>;

export type SyncFoodPhysicalActivityLevelResponseSnake = {
  [K in keyof SyncFoodPhysicalActivityLevelResponse as CamelToSnakeCase<K & string>]: SyncFoodPhysicalActivityLevelResponse[K];
};

export const syncFoodProcessedImageResponse = z.object({
  id: z.string(),
  path: z.string().optional(),
  sourceId: z.string().optional(),
  purpose: z.number().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodProcessedImageResponse = z.infer<typeof syncFoodProcessedImageResponse>;

export type SyncFoodProcessedImageResponseSnake = {
  [K in keyof SyncFoodProcessedImageResponse as CamelToSnakeCase<K & string>]: SyncFoodProcessedImageResponse[K];
};

export const syncFoodRecipeFoodStepResponse = z.object({
  id: z.string(),
  recipeFoodsId: z.string().optional(),
  code: z.string(),
  localeId: z.string().optional(),
  categoryCode: z.string().optional(),
  order: z.number().optional(),
  repeatable: z.boolean().optional(),
  required: z.boolean().optional(),
  version: z.string().optional(),
  readonly: z.date().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodRecipeFoodStepResponse = z.infer<typeof syncFoodRecipeFoodStepResponse>;

export type SyncFoodRecipeFoodStepResponseSnake = {
  [K in keyof SyncFoodRecipeFoodStepResponse as CamelToSnakeCase<K & string>]: SyncFoodRecipeFoodStepResponse[K];
};

export const syncFoodRecipeFoodResponse = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string().optional(),
  localeId: z.string().optional(),
  recipeWord: z.string().optional(),
  synonymsId: z.string().optional(),
  version: z.string().optional(),
  readonly: z.date().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodRecipeFoodResponse = z.infer<typeof syncFoodRecipeFoodResponse>;

export type SyncFoodRecipeFoodResponseSnake = {
  [K in keyof SyncFoodRecipeFoodResponse as CamelToSnakeCase<K & string>]: SyncFoodRecipeFoodResponse[K];
};

export const syncFoodSourceImageKeywordResponse = z.object({
  sourceImageId: z.string().optional(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  keyword: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodSourceImageKeywordResponse = z.infer<typeof syncFoodSourceImageKeywordResponse>;

export type SyncFoodSourceImageKeywordResponseSnake = {
  [K in keyof SyncFoodSourceImageKeywordResponse as CamelToSnakeCase<K & string>]: SyncFoodSourceImageKeywordResponse[K];
};

export const syncFoodSourceImageResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  path: z.string().optional(),
  thumbnailPath: z.string().optional(),
  uploader: z.string().optional(),
  uploadedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodSourceImageResponse = z.infer<typeof syncFoodSourceImageResponse>;

export type SyncFoodSourceImageResponseSnake = {
  [K in keyof SyncFoodSourceImageResponse as CamelToSnakeCase<K & string>]: SyncFoodSourceImageResponse[K];
};

export const syncFoodSplitListResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  localeId: z.string().optional(),
  firstWord: z.string().optional(),
  words: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodSplitListResponse = z.infer<typeof syncFoodSplitListResponse>;

export type SyncFoodSplitListResponseSnake = {
  [K in keyof SyncFoodSplitListResponse as CamelToSnakeCase<K & string>]: SyncFoodSplitListResponse[K];
};

export const syncFoodSplitWordResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  localeId: z.string().optional(),
  words: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodSplitWordResponse = z.infer<typeof syncFoodSplitWordResponse>;

export type SyncFoodSplitWordResponseSnake = {
  [K in keyof SyncFoodSplitWordResponse as CamelToSnakeCase<K & string>]: SyncFoodSplitWordResponse[K];
};

export const syncFoodStandardUnitResponse = z.object({
  id: z.string(),
  version: z.string().optional(),
  name: z.string().optional(),
  estimateIn: z.string().optional(),
  howMany: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodStandardUnitResponse = z.infer<typeof syncFoodStandardUnitResponse>;

export type SyncFoodStandardUnitResponseSnake = {
  [K in keyof SyncFoodStandardUnitResponse as CamelToSnakeCase<K & string>]: SyncFoodStandardUnitResponse[K];
};

export const syncFoodSynonymSetResponse = z.object({
  id: z.string(),
  updatedAt: z.date().optional(),
  version: z.string().optional(),
  localeId: z.string().optional(),
  synonyms: z.string().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncFoodSynonymSetResponse = z.infer<typeof syncFoodSynonymSetResponse>;

export type SyncFoodSynonymSetResponseSnake = {
  [K in keyof SyncFoodSynonymSetResponse as CamelToSnakeCase<K & string>]: SyncFoodSynonymSetResponse[K];
};

// System-related responses

export const syncSystemClientErrorReportResponse = z.object({
  id: z.string(),
  stackTrace: z.string().optional(),
  surveyStateJson: z.string().optional(),
  new: z.boolean().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemClientErrorReportResponse = z.infer<typeof syncSystemClientErrorReportResponse>;

export type SyncSystemClientErrorReportResponseSnake = {
  [K in keyof SyncSystemClientErrorReportResponse as CamelToSnakeCase<K & string>]: SyncSystemClientErrorReportResponse[K];
};

export const syncSystemFeedbackSchemeResponse = z.object({
  id: z.string(),
  name: z.string().optional(),
  type: z.string().optional(),
  sections: z.string().optional(),
  outputs: z.string().optional(),
  physicalDataFields: z.string().optional(),
  topFoods: z.string().optional(),
  meals: z.string().optional(),
  cards: z.string().optional(),
  demographicGroups: z.string().optional(),
  henryCoefficients: z.string().optional(),
  ownerId: z.string().optional(),
  visibility: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemFeedbackSchemeResponse = z.infer<typeof syncSystemFeedbackSchemeResponse>;

export type SyncSystemFeedbackSchemeResponseSnake = {
  [K in keyof SyncSystemFeedbackSchemeResponse as CamelToSnakeCase<K & string>]: SyncSystemFeedbackSchemeResponse[K];
};

export const syncSystemFixedFoodRankingResponse = z.object({
  id: z.number(),
  localeId: z.string().optional(),
  foodCode: z.string().optional(),
  rank: z.number().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemFixedFoodRankingResponse = z.infer<typeof syncSystemFixedFoodRankingResponse>;

export type SyncSystemFixedFoodRankingResponseSnake = {
  [K in keyof SyncSystemFixedFoodRankingResponse as CamelToSnakeCase<K & string>]: SyncSystemFixedFoodRankingResponse[K];
};

export const syncSystemGenUserCounterResponse = z.object({
  surveyId: z.string().optional(),
  count: z.number().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemGenUserCounterResponse = z.infer<typeof syncSystemGenUserCounterResponse>;

export type SyncSystemGenUserCounterResponseSnake = {
  [K in keyof SyncSystemGenUserCounterResponse as CamelToSnakeCase<K & string>]: SyncSystemGenUserCounterResponse[K];
};

export const syncSystemJobResponse = z.object({
  id: z.string(),
  type: z.string().optional(),
  downloadUrl: z.string().optional(),
  downloadUrlExpiresAt: z.date().optional(),
  progress: z.number().optional(),
  successful: z.boolean().optional(),
  message: z.string().optional(),
  params: z.string().optional(),
  stackTrace: z.string().optional(),
  startedAt: z.date().optional(),
  completedAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemJobResponse = z.infer<typeof syncSystemJobResponse>;

export type SyncSystemJobResponseSnake = {
  [K in keyof SyncSystemJobResponse as CamelToSnakeCase<K & string>]: SyncSystemJobResponse[K];
};

export const syncSystemLanguageTranslationsResponse = z.object({
  id: z.string(),
  languageId: z.string().optional(),
  application: z.string().optional(),
  section: z.string().optional(),
  messages: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemLanguageTranslationsResponse = z.infer<typeof syncSystemLanguageTranslationsResponse>;

export type SyncSystemLanguageTranslationsResponseSnake = {
  [K in keyof SyncSystemLanguageTranslationsResponse as CamelToSnakeCase<K & string>]: SyncSystemLanguageTranslationsResponse[K];
};

export const syncSystemLanguageResponse = z.object({
  id: z.string(),
  code: z.string(),
  englishName: z.string().optional(),
  localName: z.string().optional(),
  countryFlagCode: z.string().optional(),
  textDirection: z.string().optional(),
  ownerId: z.string().optional(),
  visibility: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemLanguageResponse = z.infer<typeof syncSystemLanguageResponse>;

export type SyncSystemLanguageResponseSnake = {
  [K in keyof SyncSystemLanguageResponse as CamelToSnakeCase<K & string>]: SyncSystemLanguageResponse[K];
};

export const syncSystemLocaleResponse = z.object({
  id: z.string(),
  code: z.string(),
  englishName: z.string().optional(),
  localName: z.string().optional(),
  respondentLanguageId: z.string().optional(),
  adminLanguageId: z.string().optional(),
  countryFlagCode: z.string().optional(),
  prototypeLocaleId: z.string().optional(),
  textDirection: z.string().optional(),
  foodIndexEnabled: z.boolean().optional(),
  foodIndexLanguageBackendId: z.string().optional(),
  ownerId: z.string().optional(),
  visibility: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemLocaleResponse = z.infer<typeof syncSystemLocaleResponse>;

export type SyncSystemLocaleResponseSnake = {
  [K in keyof SyncSystemLocaleResponse as CamelToSnakeCase<K & string>]: SyncSystemLocaleResponse[K];
};

export const syncSystemMFAAuthenticatorResponse = z.object({
  id: z.string(),
  deviceId: z.string().optional(),
  publicKey: z.string().optional(),
  counter: z.string().optional(),
  deviceType: z.string().optional(),
  backedUp: z.boolean().optional(),
  transports: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemMFAAuthenticatorResponse = z.infer<typeof syncSystemMFAAuthenticatorResponse>;

export type SyncSystemMFAAuthenticatorResponseSnake = {
  [K in keyof SyncSystemMFAAuthenticatorResponse as CamelToSnakeCase<K & string>]: SyncSystemMFAAuthenticatorResponse[K];
};

export const syncSystemMFADeviceResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  provider: z.string().optional(),
  name: z.string().optional(),
  secret: z.string().optional(),
  preferred: z.boolean().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemMFADeviceResponse = z.infer<typeof syncSystemMFADeviceResponse>;

export type SyncSystemMFADeviceResponseSnake = {
  [K in keyof SyncSystemMFADeviceResponse as CamelToSnakeCase<K & string>]: SyncSystemMFADeviceResponse[K];
};

export const syncSystemNutrientTypeResponse = z.object({
  id: z.string(),
  description: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemNutrientTypeResponse = z.infer<typeof syncSystemNutrientTypeResponse>;

export type SyncSystemNutrientTypeResponseSnake = {
  [K in keyof SyncSystemNutrientTypeResponse as CamelToSnakeCase<K & string>]: SyncSystemNutrientTypeResponse[K];
};

export const syncSystemNutrientUnitResponse = z.object({
  id: z.string(),
  description: z.string().optional(),
  symbol: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemNutrientUnitResponse = z.infer<typeof syncSystemNutrientUnitResponse>;

export type SyncSystemNutrientUnitResponseSnake = {
  [K in keyof SyncSystemNutrientUnitResponse as CamelToSnakeCase<K & string>]: SyncSystemNutrientUnitResponse[K];
};

export const syncSystemPACoOccurrenceResponse = z.object({
  localeId: z.string().optional(),
  antecedentFoodCode: z.string().optional(),
  consequentFoodCode: z.string().optional(),
  occurrences: z.number().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPACoOccurrenceResponse = z.infer<typeof syncSystemPACoOccurrenceResponse>;

export type SyncSystemPACoOccurrenceResponseSnake = {
  [K in keyof SyncSystemPACoOccurrenceResponse as CamelToSnakeCase<K & string>]: SyncSystemPACoOccurrenceResponse[K];
};

export const syncSystemPAOccurrenceResponse = z.object({
  localeId: z.string().optional(),
  foodCode: z.string().optional(),
  occurrences: z.number().optional(),
  multiplier: z.number().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPAOccurrenceResponse = z.infer<typeof syncSystemPAOccurrenceResponse>;

export type SyncSystemPAOccurrenceResponseSnake = {
  [K in keyof SyncSystemPAOccurrenceResponse as CamelToSnakeCase<K & string>]: SyncSystemPAOccurrenceResponse[K];
};

export const syncSystemPAOccurrenceTransactionCountResponse = z.object({
  localeId: z.string().optional(),
  transactionsCount: z.number().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPAOccurrenceTransactionCountResponse = z.infer<typeof syncSystemPAOccurrenceTransactionCountResponse>;

export type SyncSystemPAOccurrenceTransactionCountResponseSnake = {
  [K in keyof SyncSystemPAOccurrenceTransactionCountResponse as CamelToSnakeCase<K & string>]: SyncSystemPAOccurrenceTransactionCountResponse[K];
};

export const syncSystemPermissionRoleResponse = z.object({
  permissionId: z.string().optional(),
  roleId: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPermissionRoleResponse = z.infer<typeof syncSystemPermissionRoleResponse>;

export type SyncSystemPermissionRoleResponseSnake = {
  [K in keyof SyncSystemPermissionRoleResponse as CamelToSnakeCase<K & string>]: SyncSystemPermissionRoleResponse[K];
};

export const syncSystemPermissionUserResponse = z.object({
  permissionId: z.string().optional(),
  userId: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPermissionUserResponse = z.infer<typeof syncSystemPermissionUserResponse>;

export type SyncSystemPermissionUserResponseSnake = {
  [K in keyof SyncSystemPermissionUserResponse as CamelToSnakeCase<K & string>]: SyncSystemPermissionUserResponse[K];
};

export const syncSystemPermissionResponse = z.object({
  id: z.string(),
  name: z.string().optional(),
  displayName: z.string().optional(),
  description: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPermissionResponse = z.infer<typeof syncSystemPermissionResponse>;

export type SyncSystemPermissionResponseSnake = {
  [K in keyof SyncSystemPermissionResponse as CamelToSnakeCase<K & string>]: SyncSystemPermissionResponse[K];
};

export const syncSystemPersonalAccessTokenResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  name: z.string().optional(),
  token: z.string().optional(),
  scopes: z.string().optional(),
  revoked: z.boolean().optional(),
  usedAt: z.date().optional(),
  expiresAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPersonalAccessTokenResponse = z.infer<typeof syncSystemPersonalAccessTokenResponse>;

export type SyncSystemPersonalAccessTokenResponseSnake = {
  [K in keyof SyncSystemPersonalAccessTokenResponse as CamelToSnakeCase<K & string>]: SyncSystemPersonalAccessTokenResponse[K];
};

export const syncSystemPopularityCounterResponse = z.object({
  foodCode: z.string().optional(),
  counter: z.number().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemPopularityCounterResponse = z.infer<typeof syncSystemPopularityCounterResponse>;

export type SyncSystemPopularityCounterResponseSnake = {
  [K in keyof SyncSystemPopularityCounterResponse as CamelToSnakeCase<K & string>]: SyncSystemPopularityCounterResponse[K];
};

export const syncSystemRefreshTokenResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  revoked: z.boolean().optional(),
  expiresAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemRefreshTokenResponse = z.infer<typeof syncSystemRefreshTokenResponse>;

export type SyncSystemRefreshTokenResponseSnake = {
  [K in keyof SyncSystemRefreshTokenResponse as CamelToSnakeCase<K & string>]: SyncSystemRefreshTokenResponse[K];
};

export const syncSystemRoleUserResponse = z.object({
  roleId: z.string().optional(),
  userId: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemRoleUserResponse = z.infer<typeof syncSystemRoleUserResponse>;

export type SyncSystemRoleUserResponseSnake = {
  [K in keyof SyncSystemRoleUserResponse as CamelToSnakeCase<K & string>]: SyncSystemRoleUserResponse[K];
};

export const syncSystemRoleResponse = z.object({
  id: z.string(),
  name: z.string().optional(),
  displayName: z.string().optional(),
  description: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemRoleResponse = z.infer<typeof syncSystemRoleResponse>;

export type SyncSystemRoleResponseSnake = {
  [K in keyof SyncSystemRoleResponse as CamelToSnakeCase<K & string>]: SyncSystemRoleResponse[K];
};

export const syncSystemSigninLogResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  date: z.date().optional(),
  remoteAddress: z.string().optional(),
  provider: z.string().optional(),
  providerKey: z.string().optional(),
  successful: z.boolean().optional(),
  message: z.string().optional(),
  userAgent: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSigninLogResponse = z.infer<typeof syncSystemSigninLogResponse>;

export type SyncSystemSigninLogResponseSnake = {
  [K in keyof SyncSystemSigninLogResponse as CamelToSnakeCase<K & string>]: SyncSystemSigninLogResponse[K];
};

export const syncSystemSurveySchemePromptResponse = z.object({
  id: z.string(),
  promptId: z.string().optional(),
  name: z.string().optional(),
  prompt: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySchemePromptResponse = z.infer<typeof syncSystemSurveySchemePromptResponse>;

export type SyncSystemSurveySchemePromptResponseSnake = {
  [K in keyof SyncSystemSurveySchemePromptResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySchemePromptResponse[K];
};

export const syncSystemSurveySchemeResponse = z.object({
  id: z.string(),
  name: z.string().optional(),
  settings: z.string().optional(),
  prompts: z.string().optional(),
  meals: z.string().optional(),
  dataExport: z.string().optional(),
  ownerId: z.string().optional(),
  visibility: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySchemeResponse = z.infer<typeof syncSystemSurveySchemeResponse>;

export type SyncSystemSurveySchemeResponseSnake = {
  [K in keyof SyncSystemSurveySchemeResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySchemeResponse[K];
};

export const syncSystemSurveySubmissionCustomFieldResponse = z.object({
  id: z.string(),
  surveySubmissionId: z.string().optional(),
  name: z.string().optional(),
  value: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionCustomFieldResponse = z.infer<typeof syncSystemSurveySubmissionCustomFieldResponse>;

export type SyncSystemSurveySubmissionCustomFieldResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionCustomFieldResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionCustomFieldResponse[K];
};

export const syncSystemSurveySubmissionExternalSourceResponse = z.object({
  id: z.string(),
  foodId: z.string().optional(),
  foodType: z.string().optional(),
  source: z.string().optional(),
  searchTerm: z.string().optional(),
  type: z.string().optional(),
  data: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionExternalSourceResponse = z.infer<typeof syncSystemSurveySubmissionExternalSourceResponse>;

export type SyncSystemSurveySubmissionExternalSourceResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionExternalSourceResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionExternalSourceResponse[K];
};

export const syncSystemSurveySubmissionFieldResponse = z.object({
  id: z.string(),
  foodId: z.string().optional(),
  fieldName: z.string().optional(),
  value: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionFieldResponse = z.infer<typeof syncSystemSurveySubmissionFieldResponse>;

export type SyncSystemSurveySubmissionFieldResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionFieldResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionFieldResponse[K];
};

export const syncSystemSurveySubmissionFoodCustomFieldResponse = z.object({
  id: z.string(),
  foodId: z.string().optional(),
  name: z.string().optional(),
  value: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionFoodCustomFieldResponse = z.infer<typeof syncSystemSurveySubmissionFoodCustomFieldResponse>;

export type SyncSystemSurveySubmissionFoodCustomFieldResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionFoodCustomFieldResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionFoodCustomFieldResponse[K];
};

export const syncSystemSurveySubmissionFoodResponse = z.object({
  id: z.string(),
  parentId: z.string().optional(),
  mealId: z.string().optional(),
  index: z.number().optional(),
  code: z.string(),
  englishName: z.string().optional(),
  localName: z.string().optional(),
  readyMeal: z.boolean().optional(),
  searchTerm: z.string().optional(),
  portionSizeMethodId: z.string().optional(),
  reasonableAmount: z.boolean().optional(),
  foodGroupId: z.string().optional(),
  foodGroupEnglishName: z.string().optional(),
  foodGroupLocalName: z.string().optional(),
  brand: z.string().optional(),
  nutrientTableId: z.string().optional(),
  nutrientTableCode: z.string().optional(),
  barcode: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionFoodResponse = z.infer<typeof syncSystemSurveySubmissionFoodResponse>;

export type SyncSystemSurveySubmissionFoodResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionFoodResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionFoodResponse[K];
};

export const syncSystemSurveySubmissionMealCustomFieldResponse = z.object({
  id: z.string(),
  mealId: z.string().optional(),
  name: z.string().optional(),
  value: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionMealCustomFieldResponse = z.infer<typeof syncSystemSurveySubmissionMealCustomFieldResponse>;

export type SyncSystemSurveySubmissionMealCustomFieldResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionMealCustomFieldResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionMealCustomFieldResponse[K];
};

export const syncSystemSurveySubmissionMealResponse = z.object({
  id: z.string(),
  surveySubmissionId: z.string().optional(),
  hours: z.number().optional(),
  minutes: z.number().optional(),
  name: z.string().optional(),
  duration: z.number().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionMealResponse = z.infer<typeof syncSystemSurveySubmissionMealResponse>;

export type SyncSystemSurveySubmissionMealResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionMealResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionMealResponse[K];
};

export const syncSystemSurveySubmissionMissingFoodResponse = z.object({
  id: z.string(),
  parentId: z.string().optional(),
  mealId: z.string().optional(),
  index: z.number().optional(),
  name: z.string().optional(),
  brand: z.string().optional(),
  description: z.string().optional(),
  portionSize: z.string().optional(),
  leftovers: z.string().optional(),
  barcode: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionMissingFoodResponse = z.infer<typeof syncSystemSurveySubmissionMissingFoodResponse>;

export type SyncSystemSurveySubmissionMissingFoodResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionMissingFoodResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionMissingFoodResponse[K];
};

export const syncSystemSurveySubmissionNutrientResponse = z.object({
  id: z.string(),
  foodId: z.string().optional(),
  amount: z.number().optional(),
  nutrientTypeId: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionNutrientResponse = z.infer<typeof syncSystemSurveySubmissionNutrientResponse>;

export type SyncSystemSurveySubmissionNutrientResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionNutrientResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionNutrientResponse[K];
};

export const syncSystemSurveySubmissionPortionSizeFieldResponse = z.object({
  id: z.string(),
  foodId: z.string().optional(),
  name: z.string().optional(),
  value: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionPortionSizeFieldResponse = z.infer<typeof syncSystemSurveySubmissionPortionSizeFieldResponse>;

export type SyncSystemSurveySubmissionPortionSizeFieldResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionPortionSizeFieldResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionPortionSizeFieldResponse[K];
};

export const syncSystemSurveySubmissionResponse = z.object({
  id: z.string(),
  surveyId: z.string().optional(),
  userId: z.string().optional(),
  startTime: z.date().optional(),
  endTime: z.date().optional(),
  submissionTime: z.date().optional(),
  recallDate: z.date().optional(),
  log: z.string().optional(),
  sessionId: z.string().optional(),
  userAgent: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveySubmissionResponse = z.infer<typeof syncSystemSurveySubmissionResponse>;

export type SyncSystemSurveySubmissionResponseSnake = {
  [K in keyof SyncSystemSurveySubmissionResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveySubmissionResponse[K];
};

export const syncSystemSurveyResponse = z.object({
  id: z.string(),
  slug: z.string().optional(),
  name: z.string().optional(),
  state: z.string().optional(),
  startDate: z.date().optional(),
  endDate: z.date().optional(),
  surveySchemeId: z.string().optional(),
  localeId: z.string().optional(),
  allowGenUsers: z.boolean().optional(),
  genUserKey: z.string().optional(),
  authUrlDomainOverride: z.string().optional(),
  authUrlTokenCharset: z.string().optional(),
  authUrlTokenLength: z.number().optional(),
  authCaptcha: z.boolean().optional(),
  suspensionReason: z.string().optional(),
  surveyMonkeyUrl: z.string().optional(),
  supportEmail: z.string().optional(),
  originatingUrl: z.string().optional(),
  feedbackSchemeId: z.string().optional(),
  numberOfSubmissionsForFeedback: z.number().optional(),
  notifications: z.string().optional(),
  session: z.string().optional(),
  maximumDailySubmissions: z.number().optional(),
  maximumTotalSubmissions: z.number().optional(),
  minimumSubmissionInterval: z.number().optional(),
  version: z.string().optional(),
  surveySchemeOverrides: z.string().optional(),
  searchSettings: z.string().optional(),
  userPersonalIdentifiers: z.boolean().optional(),
  userCustomFields: z.boolean().optional(),
  ownerId: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemSurveyResponse = z.infer<typeof syncSystemSurveyResponse>;

export type SyncSystemSurveyResponseSnake = {
  [K in keyof SyncSystemSurveyResponse as CamelToSnakeCase<K & string>]: SyncSystemSurveyResponse[K];
};

export const syncSystemTaskResponse = z.object({
  id: z.string(),
  name: z.string().optional(),
  job: z.string().optional(),
  cron: z.string().optional(),
  active: z.boolean().optional(),
  description: z.string().optional(),
  params: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemTaskResponse = z.infer<typeof syncSystemTaskResponse>;

export type SyncSystemTaskResponseSnake = {
  [K in keyof SyncSystemTaskResponse as CamelToSnakeCase<K & string>]: SyncSystemTaskResponse[K];
};

export const syncSystemUserCustomFieldResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  name: z.string().optional(),
  value: z.string().optional(),
  public: z.boolean().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserCustomFieldResponse = z.infer<typeof syncSystemUserCustomFieldResponse>;

export type SyncSystemUserCustomFieldResponseSnake = {
  [K in keyof SyncSystemUserCustomFieldResponse as CamelToSnakeCase<K & string>]: SyncSystemUserCustomFieldResponse[K];
};

export const syncSystemUserPasswordResetResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  token: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserPasswordResetResponse = z.infer<typeof syncSystemUserPasswordResetResponse>;

export type SyncSystemUserPasswordResetResponseSnake = {
  [K in keyof SyncSystemUserPasswordResetResponse as CamelToSnakeCase<K & string>]: SyncSystemUserPasswordResetResponse[K];
};

export const syncSystemUserPasswordResponse = z.object({
  passwordHash: z.string().optional(),
  passwordSalt: z.string().optional(),
  passwordHasher: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserPasswordResponse = z.infer<typeof syncSystemUserPasswordResponse>;

export type SyncSystemUserPasswordResponseSnake = {
  [K in keyof SyncSystemUserPasswordResponse as CamelToSnakeCase<K & string>]: SyncSystemUserPasswordResponse[K];
};

export const syncSystemUserPhysicalDataResponse = z.object({
  sex: z.string().optional(),
  weightKg: z.number().optional(),
  heightCm: z.number().optional(),
  physicalActivityLevelId: z.string().optional(),
  birthdate: z.date().optional(),
  weightTarget: z.string().optional(),
  version: z.string().optional(),
  updatedAt: z.date().optional(),
  createdAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserPhysicalDataResponse = z.infer<typeof syncSystemUserPhysicalDataResponse>;

export type SyncSystemUserPhysicalDataResponseSnake = {
  [K in keyof SyncSystemUserPhysicalDataResponse as CamelToSnakeCase<K & string>]: SyncSystemUserPhysicalDataResponse[K];
};

export const syncSystemUserSecurableResponse = z.object({
  userId: z.string().optional(),
  securableId: z.string().optional(),
  securableType: z.string().optional(),
  action: z.string().optional(),
  fields: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserSecurableResponse = z.infer<typeof syncSystemUserSecurableResponse>;

export type SyncSystemUserSecurableResponseSnake = {
  [K in keyof SyncSystemUserSecurableResponse as CamelToSnakeCase<K & string>]: SyncSystemUserSecurableResponse[K];
};

export const syncSystemUserSubscriptionResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  type: z.string().optional(),
  subscription: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserSubscriptionResponse = z.infer<typeof syncSystemUserSubscriptionResponse>;

export type SyncSystemUserSubscriptionResponseSnake = {
  [K in keyof SyncSystemUserSubscriptionResponse as CamelToSnakeCase<K & string>]: SyncSystemUserSubscriptionResponse[K];
};

export const syncSystemUserSurveyAliasResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  surveyId: z.string().optional(),
  username: z.string().optional(),
  urlAuthToken: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserSurveyAliasResponse = z.infer<typeof syncSystemUserSurveyAliasResponse>;

export type SyncSystemUserSurveyAliasResponseSnake = {
  [K in keyof SyncSystemUserSurveyAliasResponse as CamelToSnakeCase<K & string>]: SyncSystemUserSurveyAliasResponse[K];
};

export const syncSystemUserSurveyRatingResponse = z.object({
  id: z.string(),
  type: z.string().optional(),
  submissionId: z.string().optional(),
  rating: z.number().optional(),
  comment: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserSurveyRatingResponse = z.infer<typeof syncSystemUserSurveyRatingResponse>;

export type SyncSystemUserSurveyRatingResponseSnake = {
  [K in keyof SyncSystemUserSurveyRatingResponse as CamelToSnakeCase<K & string>]: SyncSystemUserSurveyRatingResponse[K];
};

export const syncSystemUserSurveySessionResponse = z.object({
  id: z.string(),
  userId: z.string().optional(),
  surveyId: z.string().optional(),
  sessionData: z.string().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserSurveySessionResponse = z.infer<typeof syncSystemUserSurveySessionResponse>;

export type SyncSystemUserSurveySessionResponseSnake = {
  [K in keyof SyncSystemUserSurveySessionResponse as CamelToSnakeCase<K & string>]: SyncSystemUserSurveySessionResponse[K];
};

export const syncSystemUserResponse = z.object({
  id: z.string(),
  name: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  simpleName: z.string().optional(),
  multiFactorAuthentication: z.boolean().optional(),
  emailNotifications: z.boolean().optional(),
  smsNotifications: z.boolean().optional(),
  verifiedAt: z.date().optional(),
  disabledAt: z.date().optional(),
  version: z.string().optional(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
});

export type SyncSystemUserResponse = z.infer<typeof syncSystemUserResponse>;

export type SyncSystemUserResponseSnake = {
  [K in keyof SyncSystemUserResponse as CamelToSnakeCase<K & string>]: SyncSystemUserResponse[K];
};

export const entityEnum = z.enum([
  // Food-related entities
  'FoodAsServedImage',
  'FoodAsServedSet',
  'FoodAssociatedFood',
  'FoodAttributeDefaults',
  'FoodBrand',
  'FoodCategory',
  'FoodCategoryAttribute',
  'FoodCategoryCategory',
  'FoodCategoryLocal',
  'FoodCategoryPortionSizeMethod',
  'FoodDrinkwareScale',
  'FoodDrinkwareScaleV2',
  'FoodDrinkwareSet',
  'FoodDrinkwareVolumeSample',
  'FoodFood',
  'FoodFoodAttribute',
  'FoodFoodCategory',
  'FoodFoodGroup',
  'FoodFoodGroupLocal',
  'FoodFoodLocal',
  'FoodFoodLocalList',
  'FoodFoodNutrient',
  'FoodFoodPortionSizeMethod',
  // 'FoodFoodThumbnailImage',
  'FoodGuideImage',
  'FoodGuideImageObject',
  'FoodImageMap',
  'FoodImageMapObject',
  'FoodLocale',
  'FoodNutrientTable',
  'FoodNutrientTableCsvMapping',
  'FoodNutrientTableCsvMappingField',
  'FoodNutrientTableCsvMappingNutrient',
  'FoodNutrientTableRecord',
  'FoodNutrientTableRecordField',
  'FoodNutrientTableRecordNutrient',
  'FoodNutrientTypeInKcal',
  'FoodNutrientType',
  'FoodNutrientUnit',
  'FoodPhysicalActivityLevel',
  'FoodProcessedImage',
  'FoodRecipeFoodStep',
  'FoodRecipeFood',
  'FoodSourceImageKeyword',
  'FoodSourceImage',
  'FoodSplitList',
  'FoodSplitWord',
  'FoodStandardUnit',
  'FoodSynonymSet',

  // System-related entities
  // 'SystemClientErrorReport',
  'SystemFeedbackScheme',
  'SystemFixedFoodRanking',
  'SystemGenUserCounter',
  'SystemJob',
  // 'SystemLanguageTranslation', // This is not exported at @intake24/db
  'SystemLanguage',
  'SystemLocale',
  'SystemMFAAuthenticator',
  'SystemMFADevice',
  'SystemNutrientType',
  'SystemNutrientUnit',
  'SystemPACoOccurrence',
  'SystemPAOccurrence',
  'SystemPAOccurrenceTransactionCount',
  'SystemPermissionRole',
  'SystemPermissionUser',
  'SystemPermission',
  'SystemPersonalAccessToken',
  'SystemPopularityCounter',
  'SystemRefreshToken',
  'SystemRoleUser',
  'SystemRole',
  // 'SystemSignInLog', // This is not exported at @intake24/db
  'SystemSurveySchemePrompt',
  'SystemSurveyScheme',
  'SystemSurveySubmissionCustomField',
  'SystemSurveySubmissionExternalSource',
  'SystemSurveySubmissionField',
  'SystemSurveySubmissionFoodCustomField',
  'SystemSurveySubmissionFood',
  'SystemSurveySubmissionMealCustomField',
  'SystemSurveySubmissionMeal',
  'SystemSurveySubmissionMissingFood',
  'SystemSurveySubmissionNutrient',
  'SystemSurveySubmissionPortionSizeField',
  'SystemSurveySubmission',
  'SystemSurvey',
  'SystemTask',
  'SystemUserCustomField',
  'SystemUserPasswordReset',
  'SystemUserPassword',
  'SystemUserPhysicalData',
  'SystemUserSecurable',
  'SystemUserSubscription',
  'SystemUserSurveyAlias',
  'SystemUserSurveyRating',
  'SystemUserSurveySession',
  'SystemUser',
]);

export type EntityEnum = z.infer<typeof entityEnum>;

export const columnDetailSchema = z.object({
  fieldName: z.string(),
  columnName: z.string(),
  type: z.string(),
  primaryKey: z.boolean(),
  allowNull: z.boolean(),
  defaultValue: z.unknown().optional(),
  autoIncrement: z.boolean(),
  // string | boolean | {
  //     name: string;
  //     msg: string;
  // } | undefined
  unique: z.union([
    z.boolean(),
    z.string(),
    z.object({
      name: z.string(),
      msg: z.string(),
    }),
  ]).optional(),
  references: z.unknown().nullable(),
});

export type ColumnDetailSchema = z.infer<typeof columnDetailSchema>;

export const modelMetadataSchema = z.object({
  modelName: z.string(),
  tableName: z.string(),
  schema: z.string(),
  columns: z.array(columnDetailSchema),
  indexes: z.array(z.unknown()), // Typically objects representing index config
});

export type ModelMetadataSchema = z.infer<typeof modelMetadataSchema>;

const pagination = z.object({
  offset: z.number().optional().default(0),
  limit: z.number().optional().default(100),
});

const paginationMeta = pagination.merge(z.object({
  total: z.number(),
}));

/**
 * Sync version of registered entities would be perform per survey basis
 * To avoid bloating the response size
 */
export const syncEntityParam = z.object({
  entity: entityEnum,
});

export type SyncEntityParam = z.infer<typeof syncEntityParam>;

export const syncEntityBody = z.object({
  surveySlug: z.string(),
  pagination: pagination.optional().default({ offset: 0, limit: 100 }),
  since: z.coerce.date().optional(),
});

export type SyncEntityBody = z.infer<typeof syncEntityBody>;

export const checkDataBody = z.object({
  entity: entityEnum,
  since: z.coerce.date().optional(),
});

export type CheckDataBody = z.infer<typeof checkDataBody>;

export const checkDataResponse = z.object({
  entities: entityEnum.array(),
});

export type CheckDataResponse = z.infer<typeof checkDataResponse>;

export const syncEntityResponse = z.object({
  meta: z.object({
    entity: entityEnum,
    pagination: paginationMeta,
  }),
  data: z.union([
    // Food-related entities
    syncFoodAsServedImageResponse.array(),
    syncFoodAsServedSetResponse.array(),
    syncFoodAssociatedFoodResponse.array(),
    syncFoodAttributeDefaultsResponse.array(),
    syncFoodBrandResponse.array(),
    syncFoodCategoryResponse.array(),
    syncFoodCategoryAttributeResponse.array(),
    syncFoodCategoryCategoryResponse.array(),
    syncFoodCategoryLocalResponse.array(),
    syncFoodCategoryPortionSizeMethodResponse.array(),
    syncFoodDrinkwareScaleResponse.array(),
    syncFoodDrinkwareScaleV2Response.array(),
    syncFoodDrinkwareSetResponse.array(),
    syncFoodDrinkwareVolumeSampleResponse.array(),
    syncFoodFoodResponse.array(),
    syncFoodFoodAttributeResponse.array(),
    syncFoodFoodCategoryResponse.array(),
    syncFoodFoodGroupResponse.array(),
    syncFoodFoodGroupLocalResponse.array(),
    syncFoodFoodLocalResponse.array(),
    syncFoodFoodLocalListResponse.array(),
    syncFoodFoodNutrientResponse.array(),
    syncFoodFoodPortionSizeMethodResponse.array(),
    syncFoodFoodThumbnailImageResponse.array(),
    syncFoodGuideImageResponse.array(),
    syncFoodGuideImageObjectResponse.array(),
    syncFoodImageMapResponse.array(),
    syncFoodImageMapObjectResponse.array(),
    syncFoodLocaleResponse.array(),
    syncFoodNutrientTableResponse.array(),
    syncFoodNutrientTableCsvMappingResponse.array(),
    syncFoodNutrientTableCsvMappingFieldResponse.array(),
    syncFoodNutrientTableCsvMappingNutrientResponse.array(),
    syncFoodNutrientTableRecordResponse.array(),
    syncFoodNutrientTableRecordFieldResponse.array(),
    syncFoodNutrientTableRecordNutrientResponse.array(),
    syncFoodNutrientTypeInKcalResponse.array(),
    syncFoodNutrientTypeResponse.array(),
    syncFoodNutrientUnitResponse.array(),
    syncFoodPhysicalActivityLevelResponse.array(),
    syncFoodProcessedImageResponse.array(),
    syncFoodRecipeFoodStepResponse.array(),
    syncFoodRecipeFoodResponse.array(),
    syncFoodSourceImageKeywordResponse.array(),
    syncFoodSourceImageResponse.array(),
    syncFoodSplitListResponse.array(),
    syncFoodSplitWordResponse.array(),
    syncFoodStandardUnitResponse.array(),
    syncFoodSynonymSetResponse.array(),

    // System-related entities
    syncSystemClientErrorReportResponse.array(),
    syncSystemFeedbackSchemeResponse.array(),
    syncSystemFixedFoodRankingResponse.array(),
    syncSystemGenUserCounterResponse.array(),
    syncSystemJobResponse.array(),
    syncSystemLanguageTranslationsResponse.array(),
    syncSystemLanguageResponse.array(),
    syncSystemLocaleResponse.array(),
    syncSystemMFAAuthenticatorResponse.array(),
    syncSystemMFADeviceResponse.array(),
    syncSystemNutrientTypeResponse.array(),
    syncSystemNutrientUnitResponse.array(),
    syncSystemPACoOccurrenceResponse.array(),
    syncSystemPAOccurrenceResponse.array(),
    syncSystemPAOccurrenceTransactionCountResponse.array(),
    syncSystemPermissionRoleResponse.array(),
    syncSystemPermissionUserResponse.array(),
    syncSystemPermissionResponse.array(),
    syncSystemPersonalAccessTokenResponse.array(),
    syncSystemPopularityCounterResponse.array(),
    syncSystemRefreshTokenResponse.array(),
    syncSystemRoleUserResponse.array(),
    syncSystemRoleResponse.array(),
    syncSystemSigninLogResponse.array(),
    syncSystemSurveySchemePromptResponse.array(),
    syncSystemSurveySchemeResponse.array(),
    syncSystemSurveySubmissionCustomFieldResponse.array(),
    syncSystemSurveySubmissionExternalSourceResponse.array(),
    syncSystemSurveySubmissionFieldResponse.array(),
    syncSystemSurveySubmissionFoodCustomFieldResponse.array(),
    syncSystemSurveySubmissionFoodResponse.array(),
    syncSystemSurveySubmissionMealCustomFieldResponse.array(),
    syncSystemSurveySubmissionMealResponse.array(),
    syncSystemSurveySubmissionMissingFoodResponse.array(),
    syncSystemSurveySubmissionNutrientResponse.array(),
    syncSystemSurveySubmissionPortionSizeFieldResponse.array(),
    syncSystemSurveySubmissionResponse.array(),
    syncSystemSurveyResponse.array(),
    syncSystemTaskResponse.array(),
    syncSystemUserCustomFieldResponse.array(),
    syncSystemUserPasswordResetResponse.array(),
    syncSystemUserPasswordResponse.array(),
    syncSystemUserPhysicalDataResponse.array(),
    syncSystemUserSecurableResponse.array(),
    syncSystemUserSubscriptionResponse.array(),
    syncSystemUserSurveyAliasResponse.array(),
    syncSystemUserSurveyRatingResponse.array(),
    syncSystemUserSurveySessionResponse.array(),
    syncSystemUserResponse.array(),
  ]),
});

export type SyncEntityResponse = z.infer<typeof syncEntityResponse>;

/**
 * Sync Checkpoint: Tracks last successful sync point per entity
 * Used for resumable, fault-tolerant syncing with conflict detection
 * Extended with push metadata for bidirectional sync
 */
export const syncCheckpointSchema = z.object({
  entity_name: z.string(),
  last_synced_at: z.string(), // ISO 8601 UTC timestamp (pull)
  sync_status: z.enum(['init', 'in_progress', 'completed', 'failed']).default('init'),
  error_message: z.string().nullable().optional(),
  pagination_offset: z.number().default(0),
  // Push-related fields
  last_pushed_at: z.string().default('1970-01-01T00:00:00Z'), // ISO 8601 UTC timestamp (push), epoch for first push
  push_status: z.enum(['init', 'in_progress', 'completed', 'failed']).default('completed'),
  push_pagination_offset: z.number().default(0),
  push_error_message: z.string().nullable().optional(),
  version: z.string().uuid().optional(),
  updated_at: z.string(), // ISO 8601 UTC timestamp
  created_at: z.string(), // ISO 8601 UTC timestamp
});

export type SyncCheckpoint = z.infer<typeof syncCheckpointSchema>;

/**
 * Sync metadata for responses: includes server timestamp for checkpoint tracking
 */
export const syncMetaSchema = z.object({
  entity: entityEnum,
  pagination: paginationMeta,
  syncTimestamp: z.string(), // Server timestamp (ISO 8601 UTC) for checkpoint update
});

export type SyncMeta = z.infer<typeof syncMetaSchema>;

/**
 * Updated SyncEntityResponse with syncTimestamp in meta
 */
export const syncEntityResponseWithMeta = z.object({
  meta: syncMetaSchema,
  data: syncEntityResponse.shape.data,
});

export type SyncEntityResponseWithMeta = z.infer<typeof syncEntityResponseWithMeta>;

/**
 * Push-related schemas for bidirectional sync (Phase 4)
 */

/**
 * Operation type for push records
 */
export const pushOperationEnum = z.enum(['create', 'update', 'delete']);
export type PushOperation = z.infer<typeof pushOperationEnum>;

/**
 * Individual record in a push request
 * Includes operation type to distinguish between create, update, delete
 * Uses passthrough to allow any fields from the entity
 */
export const pushEntityRecordSchema = z.object({
  operation: pushOperationEnum,
}).passthrough();

export type PushEntityRecord = z.infer<typeof pushEntityRecordSchema>;

/**
 * Push request body: batch of records to upload
 */
export const pushEntityRequestSchema = z.object({
  surveySlug: z.string(),
  pagination: pagination.optional().default({ offset: 0, limit: 1000 }),
  records: pushEntityRecordSchema.array(),
});

export type PushEntityRequest = z.infer<typeof pushEntityRequestSchema>;

/**
 * Error detail for a rejected record
 */
export const pushRecordErrorSchema = z.object({
  recordId: z.any(),
  operation: pushOperationEnum,
  reason: z.string(),
  clientUpdatedAt: z.string().optional(),
  serverUpdatedAt: z.string().optional(),
});

export type PushRecordError = z.infer<typeof pushRecordErrorSchema>;

/**
 * Push response: statistics on accepted/rejected/conflicted records
 */
export const pushEntityResponseSchema = z.object({
  accepted: z.number(),
  rejected: z.number(),
  conflicted: z.number(),
  errors: pushRecordErrorSchema.array().optional(),
  syncTimestamp: z.string(), // Server timestamp for checkpoint update
});

export type PushEntityResponse = z.infer<typeof pushEntityResponseSchema>;
