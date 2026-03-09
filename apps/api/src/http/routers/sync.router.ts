import { initServer } from '@ts-rest/express';
import { col, fn, Op, literal as sqLiteral, where } from 'sequelize';
import contract from '@intake24/common/contracts';
import { entityEnum } from '@intake24/common/types/http/sync';
import type { EntityEnum, ModelMetadataSchema, SyncEntityResponse } from '@intake24/common/types/http/sync';
import { AsServedImage, AsServedSet, AssociatedFood, AttributeDefaults, Brand, Category, CategoryAttribute, CategoryCategory, CategoryLocal, CategoryPortionSizeMethod, ClientErrorReport, DrinkwareScale, DrinkwareScaleV2, DrinkwareSet, DrinkwareVolumeSample, FeedbackScheme, FixedFoodRanking, Food, FoodAttribute, FoodCategory, FoodGroup, FoodGroupLocal, FoodLocal, FoodLocalList, FoodNutrient, FoodPortionSizeMethod, FoodsLocale, FoodsNutrientType, FoodsNutrientUnit, FoodThumbnailImage, GenUserCounter, GuideImage, GuideImageObject, ImageMap, ImageMapObject, Job, Language, MFAAuthenticator, MFADevice, NutrientTable, NutrientTableCsvMapping, NutrientTableCsvMappingField, NutrientTableCsvMappingNutrient, NutrientTableRecord, NutrientTableRecordField, NutrientTypeInKcal, PACoOccurrence, PAOccurrence, PAOccurrenceTransactionCount, Permission, PermissionRole, PermissionUser, PersonalAccessToken, PhysicalActivityLevel, PopularityCounter, ProcessedImage, RecipeFood, RecipeFoodStep, RefreshToken, Role, RoleUser, SourceImage, SourceImageKeyword, SplitList, SplitWord, StandardUnit, Survey, SurveyScheme, SurveySchemePrompt, SurveySubmission, SurveySubmissionCustomField, SurveySubmissionExternalSource, SurveySubmissionField, SurveySubmissionFood, SurveySubmissionFoodCustomField, SurveySubmissionMeal, SurveySubmissionMealCustomField, SurveySubmissionMissingFood, SurveySubmissionNutrient, SurveySubmissionPortionSizeField, SynonymSet, SystemLocale, SystemNutrientType, SystemNutrientUnit, Task, User, UserCustomField, UserPassword, UserPasswordReset, UserPhysicalData, UserSecurable, UserSubscription, UserSurveyAlias, UserSurveyRating, UserSurveySession } from '@intake24/db';

const entityMap = {
  FoodAsServedImage: AsServedImage,
  FoodAsServedSet: AsServedSet,
  FoodAssociatedFood: AssociatedFood,
  FoodAttributeDefaults: AttributeDefaults,
  FoodBrand: Brand,
  FoodCategory: Category,
  FoodCategoryAttribute: CategoryAttribute,
  FoodCategoryCategory: CategoryCategory,
  FoodCategoryLocal: CategoryLocal,
  FoodCategoryPortionSizeMethod: CategoryPortionSizeMethod,
  FoodDrinkwareScale: DrinkwareScale,
  FoodDrinkwareScaleV2: DrinkwareScaleV2,
  FoodDrinkwareSet: DrinkwareSet,
  FoodDrinkwareVolumeSample: DrinkwareVolumeSample,
  FoodFood: Food,
  FoodFoodAttribute: FoodAttribute,
  FoodFoodCategory: FoodCategory,
  FoodFoodGroup: FoodGroup,
  FoodFoodGroupLocal: FoodGroupLocal,
  FoodFoodLocal: FoodLocal,
  FoodFoodLocalList: FoodLocalList,
  FoodFoodNutrient: FoodNutrient,
  FoodFoodPortionSizeMethod: FoodPortionSizeMethod,
  FoodFoodThumbnailImage: FoodThumbnailImage,
  FoodGuideImage: GuideImage,
  FoodGuideImageObject: GuideImageObject,
  FoodImageMap: ImageMap,
  FoodImageMapObject: ImageMapObject,
  FoodLocale: FoodsLocale,
  FoodNutrientTable: NutrientTable,
  FoodNutrientTableCsvMapping: NutrientTableCsvMapping,
  FoodNutrientTableCsvMappingField: NutrientTableCsvMappingField,
  FoodNutrientTableCsvMappingNutrient: NutrientTableCsvMappingNutrient,
  FoodNutrientTableRecord: NutrientTableRecord,
  FoodNutrientTableRecordField: NutrientTableRecordField,
  // 'FoodNutrientTableRecordNutrient',
  FoodNutrientTypeInKcal: NutrientTypeInKcal,
  FoodNutrientType: FoodsNutrientType,
  FoodNutrientUnit: FoodsNutrientUnit,
  FoodPhysicalActivityLevel: PhysicalActivityLevel,
  FoodProcessedImage: ProcessedImage,
  FoodRecipeFoodStep: RecipeFoodStep,
  FoodRecipeFood: RecipeFood,
  FoodSourceImageKeyword: SourceImageKeyword,
  FoodSourceImage: SourceImage,
  FoodSplitList: SplitList,
  FoodSplitWord: SplitWord,
  FoodStandardUnit: StandardUnit,
  FoodSynonymSet: SynonymSet,

  // System-related entities
  SystemClientErrorReport: ClientErrorReport,
  SystemFeedbackScheme: FeedbackScheme,
  SystemFixedFoodRanking: FixedFoodRanking,
  SystemGenUserCounter: GenUserCounter,
  SystemJob: Job,
  // 'SystemLanguageTranslation', // This is not exported at @intake24/db
  SystemLanguage: Language,
  SystemLocale,
  SystemMFAAuthenticator: MFAAuthenticator,
  SystemMFADevice: MFADevice,
  SystemNutrientType,
  SystemNutrientUnit,
  SystemPACoOccurrence: PACoOccurrence,
  SystemPAOccurrence: PAOccurrence,
  SystemPAOccurrenceTransactionCount: PAOccurrenceTransactionCount,
  SystemPermissionRole: PermissionRole,
  SystemPermissionUser: PermissionUser,
  SystemPermission: Permission,
  SystemPersonalAccessToken: PersonalAccessToken,
  SystemPopularityCounter: PopularityCounter,
  SystemRefreshToken: RefreshToken,
  SystemRoleUser: RoleUser,
  SystemRole: Role,
  // 'SystemSignInLog', // This is not exported at @intake24/db
  SystemSurveySchemePrompt: SurveySchemePrompt,
  SystemSurveyScheme: SurveyScheme,
  SystemSurveySubmissionCustomField: SurveySubmissionCustomField,
  SystemSurveySubmissionExternalSource: SurveySubmissionExternalSource,
  SystemSurveySubmissionField: SurveySubmissionField,
  SystemSurveySubmissionFoodCustomField: SurveySubmissionFoodCustomField,
  SystemSurveySubmissionFood: SurveySubmissionFood,
  SystemSurveySubmissionMealCustomField: SurveySubmissionMealCustomField,
  SystemSurveySubmissionMeal: SurveySubmissionMeal,
  SystemSurveySubmissionMissingFood: SurveySubmissionMissingFood,
  SystemSurveySubmissionNutrient: SurveySubmissionNutrient,
  SystemSurveySubmissionPortionSizeField: SurveySubmissionPortionSizeField,
  SystemSurveySubmission: SurveySubmission,
  SystemSurvey: Survey,
  SystemTask: Task,
  SystemUserCustomField: UserCustomField,
  SystemUserPasswordReset: UserPasswordReset,
  SystemUserPassword: UserPassword,
  SystemUserPhysicalData: UserPhysicalData,
  SystemUserSecurable: UserSecurable,
  SystemUserSubscription: UserSubscription,
  SystemUserSurveyAlias: UserSurveyAlias,
  SystemUserSurveyRating: UserSurveyRating,
  SystemUserSurveySession: UserSurveySession,
  SystemUser: User,
};

function extractModelMetadata(
  entityName: string,
  model: any,
): ModelMetadataSchema | null {
  // Determine schema based on entity name prefix
  let schema: string;
  let modelName: string;

  if (entityName.startsWith('Food')) {
    schema = 'Food';
    modelName = entityName.slice(4); // Remove 'Food' prefix
  }
  else if (entityName.startsWith('System')) {
    schema = 'System';
    modelName = entityName.slice(6); // Remove 'System' prefix
  }
  else {
    return null;
  }

  try {
    // Extract columns from model attributes
    const attrs = (model.getAttributes?.() || model.rawAttributes || {}) as Record<string, any>;

    const columns: any[] = [];

    for (const fieldName in attrs) {
      const attr = attrs[fieldName] as any;
      const col: any = {
        fieldName,
        columnName: attr.field || fieldName,
        type: attr.type?.constructor?.name || attr.type?.key || 'UNKNOWN',
        primaryKey: attr.primaryKey === true,
        allowNull: attr.allowNull !== false,
        autoIncrement: attr.autoIncrement === true,
        references: attr.references ?? null,
      };

      if (attr.defaultValue !== undefined) {
        col.defaultValue = attr.defaultValue;
      }

      if (attr.unique !== undefined) {
        col.unique = attr.unique;
      }

      columns.push(col);
    }

    // Extract indexes from model options
    const indexes: unknown[] = (model.options?.indexes || []).map((idx: any) => ({
      name: idx.name,
      fields: idx.fields,
      unique: idx.unique,
    }));

    // Get table name from model
    const tableName = model.tableName || model.options?.tableName || '';

    const metadata: ModelMetadataSchema = {
      modelName,
      tableName,
      schema,
      columns,
      indexes,
    };

    return metadata;
  }
  catch {
    return null;
  }
}

export function sync() {
  return initServer().router(contract.sync, {
    entities: async () => {
      const entities: ModelMetadataSchema[] = [];

      // Iterate through all entities in entityMap
      for (const entityName of entityEnum.options) {
        const model = entityMap[entityName];
        // Filter to only process Food* and System* entities
        const isValidEntity = entityName.startsWith('Food') || entityName.startsWith('System');
        if (!isValidEntity) {
          continue;
        }

        const metadata = extractModelMetadata(entityName, model as any);
        if (metadata) {
          entities.push(metadata);
        }
      }

      return { status: 200, body: entities };
    },
    checkData: async ({ body }) => {
      const updatedEntities: EntityEnum[] = [];
      for (const entityName of entityEnum.options) {
        const entity = entityMap[entityName] as any;
        const row = await entity.findOne({
          attributes: ['updatedAt'],
          where: body.find(e => e.entity === entityName)?.since
            ? sqLiteral(
                `date_trunc('milliseconds', "updated_at") > '${body.find(e => e.entity === entityName)?.since?.toISOString()}'`,
              )
            : undefined,
        });

        if (row) {
          updatedEntities.push(entityName);
        }
      }

      return { status: 200, body: { entities: updatedEntities } };
    },
    entity: async ({ body, params }) => {
      const entity = entityMap[params.entity] as any;

      const whereStmt = {
        [Op.and]: [
          where(
            fn('date_trunc', 'milliseconds', col('updated_at')),
            '>',
            body.since,
          ),
        ],
      };

      const total: number = await entity.count({ where: whereStmt });
      const rows: SyncEntityResponse['data'] = await entity.findAll({
        where: whereStmt,
        offset: body.pagination.offset,
        limit: body.pagination.limit,
      });

      return {
        status: 200,
        body: {
          data: rows,
          meta: {
            entity: params.entity,
            pagination: {
              offset: body.pagination.offset,
              limit: body.pagination.limit,
              total,
            },
          },
        },
      };
    },
  });
};
