import { initServer } from '@ts-rest/express';
import { literal as sqLiteral } from 'sequelize';
import contract from '@intake24/common/contracts';
import { entityEnum } from '@intake24/common/types/http/sync';
import type { EntityEnum, ModelMetadataSchema, SyncEntityResponse, SyncFoodDrinkwareScaleResponse, SyncFoodProcessedImageResponse } from '@intake24/common/types/http/sync';
import { AsServedImage, AsServedSet, AssociatedFood, AttributeDefaults, Brand, Category, CategoryAttribute, CategoryCategory, CategoryLocal, CategoryPortionSizeMethod, ClientErrorReport, DrinkwareScale, DrinkwareScaleV2, DrinkwareSet, DrinkwareVolumeSample, FeedbackScheme, FixedFoodRanking, Food, FoodAttribute, FoodCategory, FoodGroup, FoodGroupLocal, FoodLocal, FoodLocalList, FoodNutrient, FoodPortionSizeMethod, FoodsLocale, FoodsNutrientType, FoodsNutrientUnit, FoodThumbnailImage, GenUserCounter, GuideImage, GuideImageObject, ImageMap, ImageMapObject, Job, Language, MFAAuthenticator, MFADevice, NutrientTable, NutrientTableCsvMapping, NutrientTableCsvMappingField, NutrientTableCsvMappingNutrient, NutrientTableRecord, NutrientTableRecordField, NutrientTableRecordNutrient, NutrientTypeInKcal, PACoOccurrence, PAOccurrence, PAOccurrenceTransactionCount, Permission, PermissionRole, PermissionUser, PersonalAccessToken, PhysicalActivityLevel, PopularityCounter, ProcessedImage, RecipeFood, RecipeFoodStep, RefreshToken, Role, RoleUser, SourceImage, SourceImageKeyword, SplitList, SplitWord, StandardUnit, Survey, SurveyScheme, SurveySchemePrompt, SurveySubmission, SurveySubmissionCustomField, SurveySubmissionExternalSource, SurveySubmissionField, SurveySubmissionFood, SurveySubmissionFoodCustomField, SurveySubmissionMeal, SurveySubmissionMealCustomField, SurveySubmissionMissingFood, SurveySubmissionNutrient, SurveySubmissionPortionSizeField, SynonymSet, SystemLocale, SystemNutrientType, SystemNutrientUnit, Task, User, UserCustomField, UserPassword, UserPasswordReset, UserPhysicalData, UserSecurable, UserSubscription, UserSurveyAlias, UserSurveyRating, UserSurveySession } from '@intake24/db';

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
  FoodNutrientTableRecordNutrient: NutrientTableRecordNutrient,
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
    entity: async ({ body, params, req }) => {
      const entity = entityMap[params.entity] as any;
      const ttl = 604800; // 7 days in seconds

      const survey = await Survey.findOne({
        where: { slug: body?.surveySlug },
        include: [{ association: 'locale', attributes: ['id', 'code'] }],
      });

      if (!survey) {
        return {
          status: 404,
          body: { message: 'Survey not found' },
        };
      };

      // For complex JOIN queries with ambiguous columns, use qualified names
      // For simple queries, use unqualified names and let Sequelize handle it
      let whereStmt: any;
      if (body.since) {
        if (params.entity === 'FoodNutrientTableRecordNutrient') {
          // Use NutrientTableRecordNutrient (the model name) as table alias
          whereStmt = sqLiteral(`date_trunc('milliseconds', "NutrientTableRecordNutrient"."updated_at") > '${body.since?.toISOString()}'`);
        }
        else {
          // For other entities, use unqualified column - Sequelize handles it
          whereStmt = sqLiteral(`date_trunc('milliseconds', "updated_at") > '${body.since?.toISOString()}'`);
        }
      }
      else {
        whereStmt = undefined;
      }

      let total: number = 0;
      let rows: SyncEntityResponse['data'] = [];

      // Some local entities may require special handling to reduce the size
      if (params.entity === 'FoodNutrientTableRecordNutrient') {
        const localeInclude = [
          {
            association: 'record',
            attributes: ['id'],
            required: true,
            include: [
              {
                association: 'foods',
                attributes: [],
                required: true,
                where: { localeId: survey.locale?.code },
              },
            ],
          },
        ];

        total = await NutrientTableRecordNutrient.count({ where: whereStmt, include: localeInclude });
        rows = await NutrientTableRecordNutrient.findAll({
          where: whereStmt,
          include: localeInclude,
          order: [['updatedAt', 'ASC']],
          offset: body.pagination.offset,
          limit: body.pagination.limit,
        });
      }
      else if (params.entity === 'FoodSourceImageKeyword') {
        // SourceImageKeyword has composite key (sourceImageId, keyword), no id column
        total = await SourceImageKeyword.count({ where: whereStmt });
        rows = await SourceImageKeyword.findAll({
          where: whereStmt,
          attributes: { exclude: ['id'] }, // Exclude non-existent id column
          order: [['updatedAt', 'ASC']],
          offset: body.pagination.offset,
          limit: body.pagination.limit,
        });
      }
      else {
        total = await entity.count({ where: whereStmt });
        rows = await entity.findAll({
          where: whereStmt,
          offset: body.pagination.offset,
          limit: body.pagination.limit,
        });
      }

      if (params.entity === 'FoodDrinkwareScale') {
        rows = await Promise.all(
          (rows as SyncFoodDrinkwareScaleResponse[]).map(async row => ({
            id: row.id!,
            label: row.label,
            drinkwareSetId: row.drinkwareSetId,
            width: row.width,
            height: row.height,
            emptyLevel: row.emptyLevel,
            fullLevel: row.fullLevel,
            choiceId: row.choiceId,
            version: row.version,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            deletedAt: row.deletedAt,
            baseImageUrl: await req?.scope?.cradle?.cache?.remember?.(`sync:drinkware-scale:${row?.baseImageUrl}`, ttl, async () => await req?.scope?.cradle?.s3?.presignedGetObject?.(row.baseImageUrl!, ttl)),
            overlayImageUrl: await req?.scope?.cradle?.cache?.remember?.(`sync:drinkware-scale:${row?.overlayImageUrl}`, ttl, async () => await req?.scope?.cradle?.s3?.presignedGetObject?.(row.overlayImageUrl!, ttl)),
          })),
        );
      }

      else if (params.entity === 'FoodProcessedImage') {
        rows = await Promise.all(
          (rows as SyncFoodProcessedImageResponse[]).map(async row => ({
            id: row.id,
            path: await req?.scope?.cradle?.cache?.remember?.(`sync:processed-image:${row.path}`, ttl, async () => await req?.scope?.cradle?.s3?.presignedGetObject?.(row.path!, ttl)),
            version: row.version,
            createdAt: row.createdAt,
            updatedAt: row.updatedAt,
            deletedAt: row.deletedAt,
            sourceId: row.sourceId,
            purpose: row.purpose,
          })),
        );
      }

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
            syncTimestamp: new Date().toISOString(),
          },
        },
      };
    },
    push: async ({ params, body }) => {
      // Fetch survey for validation
      const survey = await Survey.findOne({
        where: { slug: body.surveySlug },
        include: [{ association: 'locale', attributes: ['id', 'code'] }],
      });

      if (!survey) {
        return {
          status: 404,
          body: { message: 'Survey not found' },
        };
      }

      const entity = entityMap[params.entity] as any;
      if (!entity) {
        return {
          status: 400,
          body: { message: `Unknown entity: ${params.entity}` },
        };
      }

      let accepted = 0;
      let rejected = 0;
      let conflicted = 0;
      const errors: Array<{ recordId?: any; operation: 'create' | 'update' | 'delete'; reason: string; clientUpdatedAt?: string; serverUpdatedAt?: string }> = [];

      // Process each record in the push batch
      for (const record of body.records) {
        const { operation, ...recordData } = record;
        const recordId = (recordData as any)?.id;

        try {
          if (operation === 'create') {
            // Create new record
            try {
              await entity.create(recordData);
              accepted++;
            }
            catch (createError: any) {
              if (createError.name === 'SequelizeUniqueConstraintError') {
                // Record already exists, treat as conflict
                conflicted++;
              }
              else {
                rejected++;
                errors.push({
                  recordId,
                  operation,
                  reason: `Create failed: ${createError.message}`,
                });
              }
            }
          }
          else if (operation === 'update') {
            // Update existing record with conflict detection
            const existingRecord = await entity.findByPk(recordId);

            if (!existingRecord) {
              rejected++;
              errors.push({
                recordId,
                operation,
                reason: 'Record not found',
              });
            }
            else {
              const serverUpdatedAtValue = existingRecord.updatedAt?.toISOString?.() || (existingRecord.updatedAt as any);
              const serverUpdatedAt = typeof serverUpdatedAtValue === 'string' ? serverUpdatedAtValue : null;
              const clientUpdatedAtValue = (recordData as Record<string, any>)?.updated_at;
              const clientUpdatedAt = typeof clientUpdatedAtValue === 'string' ? clientUpdatedAtValue : null;

              // Apply last-write-wins conflict resolution
              if (clientUpdatedAt && serverUpdatedAt) {
                const clientTime = new Date(clientUpdatedAt as string).getTime();
                const serverTime = new Date(serverUpdatedAt as string).getTime();

                if (clientTime >= serverTime) {
                  // Client wins or equal: accept update
                  await entity.update(recordData, { where: { id: recordId } });
                  accepted++;
                }
                else {
                  // Server is newer: reject
                  conflicted++;
                  errors.push({
                    recordId,
                    operation,
                    reason: `Conflict: server version is newer (${serverUpdatedAt} >= ${clientUpdatedAt})`,
                    clientUpdatedAt,
                    serverUpdatedAt,
                  });
                }
              }
              else {
                // No timestamps: accept update (permissive)
                await entity.update(recordData, { where: { id: recordId } });
                accepted++;
              }
            }
          }
          else if (operation === 'delete') {
            // Soft delete record (set deletedAt)
            const existingRecord = await entity.findByPk(recordId);

            if (!existingRecord) {
              rejected++;
              errors.push({
                recordId,
                operation,
                reason: 'Record not found',
              });
            }
            else {
              await entity.update({ deletedAt: new Date() }, { where: { id: recordId } });
              accepted++;
            }
          }
        }
        catch (error: any) {
          rejected++;
          errors.push({
            recordId,
            operation,
            reason: `Error: ${error?.message || String(error)}`,
          });
        }
      }

      return {
        status: 200,
        body: {
          accepted,
          rejected,
          conflicted,
          errors: errors.length > 0 ? errors : undefined,
          syncTimestamp: new Date().toISOString(),
        },
      };
    },
  });
};
