import { z } from 'zod';

export const syncSurveyParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveyParam = z.infer<typeof syncSurveyParam>;

export const syncSurveyResponse = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  schemeId: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveyResponse = z.infer<typeof syncSurveyResponse>;

export const syncSurveySchemeParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySchemeParam = z.infer<typeof syncSurveySchemeParam>;

export const syncSurveySchemeResponse = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string().nullable(),
  prompts: z.array(z.object({
    id: z.string(),
    type: z.enum(['text', 'number', 'select', 'multiselect', 'boolean']),
    label: z.record(z.string(), z.string().nullable()),
    options: z.array(z.object({
      value: z.string(),
      label: z.record(z.string(), z.string().nullable()),
    })).optional(),
    orderBy: z.number(),
    createdAt: z.date().optional(),
    updatedAt: z.date().optional(),
    deletedAt: z.date().optional(),
  })),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySchemeResponse = z.infer<typeof syncSurveySchemeResponse>;

export const syncSurveySubmissionParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionParam = z.infer<typeof syncSurveySubmissionParam>;

export const syncSurveySubmissionResponse = z.object({
  id: z.string(),
  surveyId: z.string(),
  respondentId: z.string(),
  submittedAt: z.date(),
  customFields: z.array(z.object({
    name: z.string(),
    value: z.string(),
  })),
  externalSources: z.array(z.object({
    name: z.string(),
    value: z.string(),
  })),
  fields: z.array(z.object({
    promptId: z.string(),
    value: z.string(),
  })),
  meals: z.array(z.object({
    name: z.string(),
    customFields: z.array(z.object({
      name: z.string(),
      value: z.string(),
    })),
    foods: z.array(z.object({
      code: z.string(),
      name: z.string().nullable(),
      foodGroupId: z.string().nullable(),
      portionSizeFields: z.array(z.object({
        name: z.string(),
        value: z.string(),
      })),
      nutrientFields: z.array(z.object({
        name: z.string(),
        value: z.string(),
      })),
      customFields: z.array(z.object({
        name: z.string(),
        value: z.string(),
      })),
    })),
  })),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionResponse = z.infer<typeof syncSurveySubmissionResponse>;

export const syncSurveySubmissionCustomFieldParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionCustomFieldParam = z.infer<typeof syncSurveySubmissionCustomFieldParam>;

export const syncSurveySubmissionCustomFieldResponse = z.object({
  id: z.string(),
  surveySubmissionId: z.string(),
  name: z.string(),
  value: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionCustomFieldResponse = z.infer<typeof syncSurveySubmissionCustomFieldResponse>;

export const syncSurveySubmissionExternalSourceParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionExternalSourceParam = z.infer<typeof syncSurveySubmissionExternalSourceParam>;

export const syncSurveySubmissionExternalSourceResponse = z.object({
  id: z.string(),
  surveySubmissionId: z.string(),
  name: z.string(),
  value: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionExternalSourceResponse = z.infer<typeof syncSurveySubmissionExternalSourceResponse>;

export const syncSurveySubmissionFieldParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionFieldParam = z.infer<typeof syncSurveySubmissionFieldParam>;

export const syncSurveySubmissionFieldResponse = z.object({
  id: z.string(),
  surveySubmissionId: z.string(),
  promptId: z.string(),
  value: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionFieldResponse = z.infer<typeof syncSurveySubmissionFieldResponse>;

export const syncSurveySubmissionMealParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionMealParam = z.infer<typeof syncSurveySubmissionMealParam>;

export const syncSurveySubmissionMealResponse = z.object({
  id: z.string(),
  surveySubmissionId: z.string(),
  name: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionMealResponse = z.infer<typeof syncSurveySubmissionMealResponse>;

// SurveySubmissionMealCustomField

export const syncSurveySubmissionMealCustomFieldParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionMealCustomFieldParam = z.infer<typeof syncSurveySubmissionMealCustomFieldParam>;

export const syncSurveySubmissionMealCustomFieldResponse = z.object({
  id: z.string(),
  surveySubmissionMealId: z.string(),
  name: z.string(),
  value: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionMealCustomFieldResponse = z.infer<typeof syncSurveySubmissionMealCustomFieldResponse>;

// SurveySubmissionFood

export const syncSurveySubmissionFoodParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionFoodParam = z.infer<typeof syncSurveySubmissionFoodParam>;

export const syncSurveySubmissionFoodResponse = z.object({
  id: z.string(),
  surveySubmissionMealId: z.string(),
  code: z.string(),
  name: z.string().nullable(),
  foodGroupId: z.string().nullable(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionFoodResponse = z.infer<typeof syncSurveySubmissionFoodResponse>;

// SurveySubmissionFoodCustomField

export const syncSurveySubmissionFoodCustomFieldParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionFoodCustomFieldParam = z.infer<typeof syncSurveySubmissionFoodCustomFieldParam>;

export const syncSurveySubmissionFoodCustomFieldResponse = z.object({
  id: z.string(),
  surveySubmissionFoodId: z.string(),
  name: z.string(),
  value: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionFoodCustomFieldResponse = z.infer<typeof syncSurveySubmissionFoodCustomFieldResponse>;

// SurveySubmissionMissingFood

export const syncSurveySubmissionMissingFoodParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionMissingFoodParam = z.infer<typeof syncSurveySubmissionMissingFoodParam>;

export const syncSurveySubmissionMissingFoodResponse = z.object({
  id: z.string(),
  surveySubmissionId: z.string(),
  description: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionMissingFoodResponse = z.infer<typeof syncSurveySubmissionMissingFoodResponse>;

// SurveySubmissionNutrient

export const syncSurveySubmissionNutrientParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionNutrientParam = z.infer<typeof syncSurveySubmissionNutrientParam>;

export const syncSurveySubmissionNutrientResponse = z.object({
  id: z.string(),
  surveySubmissionFoodId: z.string(),
  name: z.string(),
  value: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionNutrientResponse = z.infer<typeof syncSurveySubmissionNutrientResponse>;

// SurveySubmissionPortionSizeField

export const syncSurveySubmissionPortionSizeFieldParam = z.object({
  id: z.string(),
  version: z.string(),
});

export type SyncSurveySubmissionPortionSizeFieldParam = z.infer<typeof syncSurveySubmissionPortionSizeFieldParam>;

export const syncSurveySubmissionPortionSizeFieldResponse = z.object({
  id: z.string(),
  surveySubmissionFoodId: z.string(),
  name: z.string(),
  value: z.string(),
  createdAt: z.date().optional(),
  updatedAt: z.date().optional(),
  deletedAt: z.date().optional(),
  version: z.string().optional(),
});

export type SyncSurveySubmissionPortionSizeFieldResponse = z.infer<typeof syncSurveySubmissionPortionSizeFieldResponse>;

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

export const entityEnum = z.enum([
  // == SURVEY-RELATED ==
  'Survey',
  'SurveyScheme',
  'SurveySubmission',
  'SurveySubmissionCustomField',
  'SurveySubmissionExternalSource',
  'SurveySubmissionField',
  'SurveySubmissionMeal',
  'SurveySubmissionMealCustomField',
  'SurveySubmissionFood',
  'SurveySubmissionFoodCustomField',
  'SurveySubmissionMissingFood',
  'SurveySubmissionNutrient',
  'SurveySubmissionPortionSizeField',

  // == FOOD-RELATED ==
  'AsServedImage',
  'AsServedSet',
  // 'AssociatedFood',
  // 'AttributeDefaults',
  // 'Brand',
  'Category',
  // 'CategoryAttribute',
  'CategoryCategory',
  'CategoryLocal',
  'CategoryPortionSizeMethod',
  // 'DrinkwareScale',
  // 'DrinkwareScaleV2',
  // 'DrinkwareSet',
  // 'DrinkwareVolumeSample',
  'Food',
  // 'FoodAttribute',
  'FoodCategory',
  'FoodGroup',
  // 'FoodGroupLocal',
  'FoodLocal',
  // 'FoodLocalList',
  'FoodNutrient',
  'FoodPortionSizeMethod',
  // 'FoodThumbnailImage',
  'FoodsLocale',
  // 'GuideImage',
  // 'GuideImageObject',
  // 'ImageMap',
  // 'ImageMapObject',
  'NutrientTable',
  // 'NutrientTableCsvMapping',
  // 'NutrientTableCsvMappingField',
  // 'NutrientTableCsvMappingNutrient',
  'NutrientTableRecord',
  // 'NutrientTableRecordField',
  'NutrientTableRecordNutrient',
  // 'NutrientTypeInKcal',
  // 'FoodsNutrientType',
  // 'FoodsNutrientUnit',
  // 'PhysicalActivityLevel',
  'ProcessedImage',
  // 'RecipeFoodStep',
  // 'RecipeFood',
  // 'SourceImageKeyword',
  // 'SourceImage',
  // 'SplitList',
  // 'SplitWord',
  // 'StandardUnit',
  // 'SynonymSet',
]);
export type EntityEnum = z.infer<typeof entityEnum>;

const pagination = z.object({
  offset: z.number().optional().default(0),
  limit: z.number().optional().default(100),
});

const paginationMeta = pagination.merge(z.object({
  total: z.number(),
}));

export const syncVersionsQuery = z.object({
  entity: entityEnum,
  pagination: pagination.optional().default({ offset: 0, limit: 100 }),
  since: z.date().optional(),
});

export type SyncVersionsQuery = z.infer<typeof syncVersionsQuery>;

export const syncVersionsResponse = z.object({
  meta: z.object({
    entity: entityEnum,
    pagination: paginationMeta,
  }),
  data: z.union([
    syncAsServedImageResponse.array(),
    syncAsServedSetResponse.array(),
    syncCategoryResponse.array(),
    syncCategoryCategoryResponse.array(),
    syncCategoryLocalResponse.array(),
    syncCategoryPortionSizeMethodResponse.array(),
    syncFoodResponse.array(),
    syncFoodCategoryResponse.array(),
    syncFoodGroupResponse.array(),
    syncFoodLocalResponse.array(),
    syncFoodNutrientResponse.array(),
    syncFoodPortionSizeMethodResponse.array(),
    syncFoodLocaleResponse.array(),
    syncNutrientTableResponse.array(),
    syncNutrientTableRecordResponse.array(),
    syncNutrientTableRecordNutrientResponse.array(),
    syncProcessedImageResponse.array(),
  ]),
});

export type SyncVersionsResponse = z.infer<typeof syncVersionsResponse>;
