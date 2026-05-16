import { addDays } from 'date-fns/addDays';
import { addMinutes } from 'date-fns/addMinutes';
import { startOfDay } from 'date-fns/startOfDay';
import { jsonrepair } from 'jsonrepair';
import omit from 'lodash/omit';
import slugify from 'slugify';
import { v4 as uuidv4 } from 'uuid';
import type { DemographicGroup, FeedbackMeals, FeedbackOutput, FeedbackPhysicalDataField, FeedbackSection, FeedbackType, HenryCoefficient, TopFoods } from '@intake24/common/feedback';
import type { Card } from '@intake24/common/feedback/cards';
import type { ExternalSource } from '@intake24/common/prompts';
import type { SinglePrompt } from '@intake24/common/prompts/prompts';
import type { CustomPromptAnswer, EncodedFood, ExternalSourceRecord, FoodState, Meal, MissingFood, RecallPrompts, RecipeBuilder, SchemeOverrides, SchemeSettings, SessionSettings, SurveySearchSettings, SurveyState, SurveyStatus } from '@intake24/common/surveys';
import { flattenSchemeWithSection, groupSchemeMultiPrompts, isMealSection, portionSizeMappers } from '@intake24/common/surveys';
import type { Dictionary, WithKey } from '@intake24/common/types/common';
import type {
  CreateUserResponse,
  GenerateUserResponse,
  PublicSurveyEntry,
  SurveyEntryResponse,
  SurveyHelpRequest,
  SurveyRatingRequest,
  SurveySubmissionResponse,
  SurveyUserInfoResponse,
  SurveyUserSessionResponse,
  SyncFoodFoodGroupLocalResponse,
  SyncFoodFoodGroupResponse,
  SyncFoodFoodLocalResponse,
  SyncFoodFoodResponse,
  SyncFoodNutrientTableRecordFieldResponse,
  SyncFoodNutrientTableRecordNutrientResponse,
  SyncFoodNutrientTableRecordResponse,
  SyncSystemFeedbackSchemeResponse,
  SyncSystemLocaleResponse,
  SyncSystemPermissionResponseSnake,
  SyncSystemPermissionUserResponseSnake,
  SyncSystemSurveyResponse,
  SyncSystemSurveyResponseSnake,
  SyncSystemSurveySchemeResponse,
  SyncSystemSurveySubmissionExternalSourceResponse,
  SyncSystemSurveySubmissionFieldResponse,
  SyncSystemSurveySubmissionFoodCustomFieldResponse,
  SyncSystemSurveySubmissionFoodResponse,
  SyncSystemSurveySubmissionMissingFoodResponse,
  SyncSystemSurveySubmissionNutrientResponse,
  SyncSystemSurveySubmissionPortionSizeFieldResponse,
  SyncSystemUserCustomFieldResponse,
  SyncSystemUserResponse,
  SyncSystemUserSurveyAliasResponseSnake,
  SyncSystemUserSurveySessionResponse,
} from '@intake24/common/types/http';
import type { GetJobParams } from '@intake24/common/types/jobs';
import { merge, randomString } from '@intake24/common/util';
import { useUser } from '../stores';
import { getIntake24SQLiteClient } from './sqlite.service';
import { sqliteQuery } from './sw.service';
import { tsRestClient } from './ts-rest.service';

type GenerateUserPayload = {
  captcha?: string;
};
type ImportUsersPayload = GetJobParams<'SurveyRespondentsBatchAdd'>;
type FoodLocal = SyncFoodFoodLocalResponse & {
  main: SyncFoodFoodResponse;
  nutrientRecords: (SyncFoodNutrientTableRecordResponse & {
    fields: SyncFoodNutrientTableRecordFieldResponse[];
    nutrients: SyncFoodNutrientTableRecordNutrientResponse[];
  })[];
};
type FoodGroup = SyncFoodFoodGroupResponse & { localGroups: SyncFoodFoodGroupLocalResponse[] };
type FoodCodes = { foodCodes: string[]; groupCodes: string[] };
type FoodGroupMap = Record<string, FoodGroup>;
type FoodLocalMap = Record<string, FoodLocal>;

export type CollectedNutrientInfo = {
  nutrients: SyncSystemSurveySubmissionNutrientResponse[];
  fields: SyncSystemSurveySubmissionFieldResponse[];
  portionSizes: SyncSystemSurveySubmissionPortionSizeFieldResponse[];
};

export type CustomAnswers<K extends string | number | symbol> = WithKey<K> & {
  id: string;
  name: string;
  value: string;
};

export type CollectFoodsOps = {
  foodGroups: FoodGroupMap;
  foods: FoodLocalMap;
  mealId: string;
  parentId?: string;
};

export type CollectedFoods = {
  inputs: SyncSystemSurveySubmissionFoodResponse[];
  states: (EncodedFood | RecipeBuilder)[];
  missingInputs: SyncSystemSurveySubmissionMissingFoodResponse[];
  missingStates: MissingFood[];
};

function collectCustomAnswers<T extends 'surveySubmissionId' | 'mealId' | 'foodId'>(propId: T, id: string, promptAnswers: Dictionary<CustomPromptAnswer>, prompts: string[]): CustomAnswers<T>[] {
  const customAnswers = Object.entries(promptAnswers)
    .filter(([name]) => prompts.includes(name))
    .map(([name, answer]) => ({
      id: uuidv4(),
      [propId]: id,
      name,
      value: Array.isArray(answer) ? answer.join(', ') : answer?.toString() ?? 'N/A',
    }));

  return customAnswers as CustomAnswers<T>[];
}

function collectFoods(ops: CollectFoodsOps) {
  return (collectedFoods: CollectedFoods, foodState: FoodState): CollectedFoods => {
    const { foodGroups, foods, mealId, parentId } = ops;

    if (foodState.type === 'free-text') {
      console.log(`Submission: ${foodState.type} food record present in submission, skipping...`);
      return collectedFoods;
    }

    if (foodState.type === 'missing-food') {
      const { info } = foodState;
      if (!info) {
        console.log(`Submission: ${foodState.type} without info, skipping...`);
        return collectedFoods;
      }

      collectedFoods.missingInputs.push({
        ...(() => {
          const {
            name,
            brand,
            barcode,
            description,
            portionSize,
            leftovers,
            ...rest
          } = info;

          return {
            ...rest,
            name: name ?? undefined,
            brand: brand ?? undefined,
            barcode: barcode ?? undefined,
            description: description ?? undefined,
            portionSize: portionSize ?? undefined,
            leftovers: leftovers ?? undefined,
          };
        })(),
        id: uuidv4(),
        parentId,
        mealId,
        index: collectedFoods.inputs.length + collectedFoods.missingInputs.length,
      });
      collectedFoods.missingStates.push(foodState);

      return collectedFoods;
    }

    if (foodState.type === 'recipe-builder') {
      const { linkedFoods, searchTerm, template } = foodState;

      const foodGroupRecord = foodGroups['0'];

      if (!foodGroupRecord) {
        console.log(`Submission: food group '0' not found, skipping...`);
        return collectedFoods;
      }

      if (!foodGroupRecord.localGroups)
        throw new Error('Submission: not loaded foodGroupRecord relationships');

      const { id: foodGroupId, name: foodGroupEnglishName, localGroups } = foodGroupRecord;
      const id = uuidv4();

      collectedFoods.inputs.push({
        id,
        parentId,
        mealId,
        index: collectedFoods.inputs.length + collectedFoods.missingInputs.length,
        code: template.code,
        englishName: template.name,
        localName: template.name,
        readyMeal: false,
        searchTerm: (searchTerm ?? '').slice(0, 256),
        portionSizeMethodId: 'recipe-builder',
        reasonableAmount: true,
        foodGroupId,
        foodGroupEnglishName,
        foodGroupLocalName: localGroups[0]?.name ?? foodGroupEnglishName,
        brand: undefined,
        barcode: undefined,
        nutrientTableId: '',
        nutrientTableCode: '',
      });
      collectedFoods.states.push(foodState);

      return linkedFoods.reduce(
        collectFoods({ foodGroups, foods, mealId, parentId: id }),
        collectedFoods,
      );
    }

    const {
      data: { code, groupCode, reasonableAmount, localName },
      flags,
      linkedFoods,
      portionSize,
      searchTerm,
    } = foodState;

    const foodRecord = foods[code];
    const foodGroupRecord = foodGroups[groupCode];

    if (!foodRecord) {
      console.log(`Submission: food '${code}' not found, skipping...`);
      return collectedFoods;
    }

    if (!foodGroupRecord) {
      console.log(`Submission: food group '${groupCode}' not found, skipping...`);
      return collectedFoods;
    }

    if (!foodRecord.main || !foodRecord.nutrientRecords || !foodGroupRecord.localGroups)
      throw new Error('Submission: not loaded foodRecord/foodGroupRecord relationships');

    const {
      nutrientRecords,
      main: { name: englishName },
    } = foodRecord;
    const { id: foodGroupId, name: foodGroupEnglishName, localGroups } = foodGroupRecord;

    if (!portionSize) {
      console.log(`Submission: Missing portion size data for food code (${code}), skipping...`);
      return collectedFoods;
    }

    const portionSizeWeight
      = (portionSize.servingWeight ?? 0) - (portionSize.leftoversWeight ?? 0);
    const id = uuidv4();

    console.log(`Collecting food for submission`, { nutrientRecords });

    collectedFoods.inputs.push({
      id,
      parentId,
      mealId,
      index: collectedFoods.inputs.length + collectedFoods.missingInputs.length,
      code,
      englishName,
      localName,
      readyMeal: flags.includes('ready-meal'),
      searchTerm: (searchTerm ?? '').slice(0, 256),
      portionSizeMethodId: portionSize.method,
      reasonableAmount: reasonableAmount >= portionSizeWeight,
      foodGroupId,
      foodGroupEnglishName,
      foodGroupLocalName: localGroups[0]?.name ?? foodGroupEnglishName,
      brand: undefined,
      barcode: undefined,
      nutrientTableId: nutrientRecords[0]?.nutrientTableId ?? '0',
      nutrientTableCode: nutrientRecords[0]?.nutrientTableRecordId ?? '0',
    });
    collectedFoods.states.push(foodState);

    return linkedFoods.reduce(
      collectFoods({ foodGroups, foods, mealId, parentId: id }),
      collectedFoods,
    );
  };
}

function collectFoodCodes(foods: FoodState[]) {
  return foods.reduce<FoodCodes>(
    (acc, food) => {
      const { linkedFoods, type } = food;
      if (type === 'free-text') {
        // console.log(`Submission: ${type} food record present in 'collectFoodCodes, skipping...`);
        console.log(`Submission: ${type} food record present in 'collectFoodCodes, skipping...`, { food });
        return acc;
      }

      if (type === 'encoded-food') {
        acc.foodCodes.push(food.data.code);
        acc.groupCodes.push(food.data.groupCode);
      }

      if (linkedFoods.length) {
        const { foodCodes, groupCodes } = collectFoodCodes(linkedFoods);
        acc.foodCodes.push(...foodCodes);
        acc.groupCodes.push(...groupCodes);
      }

      return acc;
    },
    { foodCodes: [], groupCodes: [] },
  );
}

function collectFoodCompositionData(foodId: string, foodState: EncodedFood | RecipeBuilder, foods: FoodLocalMap) {
  const collectedData: CollectedNutrientInfo = { fields: [], nutrients: [], portionSizes: [] };

  if (foodState.type === 'recipe-builder')
    return collectedData;

  const {
    portionSize,
    data: { code },
  } = foodState;

  const foodRecord = foods[code];

  if (!foodRecord) {
    console.log(`Submission: food code not found (${code}), skipping...`);
    return collectedData;
  }

  if (!foodRecord.main || !foodRecord.nutrientRecords)
    throw new Error('Submission: not loaded foodRecord relationships');

  if (!portionSize) {
    console.log(`Submission: Missing portion size data for food code (${code}), skipping...`);
    return collectedData;
  }

  const portionSizeWeight = (portionSize.servingWeight ?? 0) - (portionSize.leftoversWeight ?? 0);

  // Collect portion sizes data
  // @ts-expect-error TS doesn't narrow type based on previous check
  collectedData.portionSizes = portionSizeMappers[portionSize.method](foodId, portionSize);

  // Bail if no nutrient record links - missing encoded food link
  if (!foodRecord.nutrientRecords.length) {
    console.log(`Submission: Missing nutrient mapping for food code (${code}), skipping...`);
    return collectedData;
  }

  const [nutrientTableRecord] = foodRecord.nutrientRecords;
  if (!nutrientTableRecord.nutrients || !nutrientTableRecord.fields)
    throw new Error('Submission: not loaded nutrient relationships');

  // Collect food composition fields
  collectedData.fields = nutrientTableRecord.fields.map(({ name, value }) => ({
    id: uuidv4(),
    foodId,
    fieldName: name,
    value,
  }));

  // Collect food composition nutrients
  collectedData.nutrients = nutrientTableRecord.nutrients.map(
    ({ nutrientTypeId, unitsPer100g }) => ({
      id: uuidv4(),
      foodId,
      nutrientTypeId,
      amount: ((unitsPer100g || 0) * portionSizeWeight) / 100.0,
    }),
  );

  return collectedData;
}

function collectExternalSources(foodId: string, foodType: 'food' | 'missing-food', externalSources?: ExternalSourceRecord) {
  if (!externalSources)
    return [];

  const externalSourcesData: (ExternalSourceRecord['open-food-facts'] & { id: string; foodId: string; foodType: 'food' | 'missing-food'; source: ExternalSource })[] = [];

  for (const [source, info] of Object.entries(externalSources)) {
    if (!info)
      continue;

    externalSourcesData.push({
      id: uuidv4(),
      foodId,
      foodType,
      source: source as ExternalSource,
      ...info,
    });
  }

  return externalSourcesData;
}

export default {
  createUser: async (surveyId: string, token: string): Promise<CreateUserResponse> => {
    try {
      const { status, body } = await tsRestClient.survey.createUser({
        params: { slug: surveyId },
        body: { token },
      });

      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to create user');
  },

  generateUser: async (surveyId: string, payload: GenerateUserPayload): Promise<GenerateUserResponse> => {
    try {
      const { status, body } = await tsRestClient.survey.generateUser({
        params: { slug: surveyId },
        body: payload,
      });

      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to generate user');
  },

  importUsers: async (surveyId: string, payload: ImportUsersPayload['data']): Promise<void> => {
    try {
      const { status } = await tsRestClient.survey.importUsers({
        params: { slug: surveyId },
        body: { data: payload, captcha: undefined },
      });

      if (status !== 200) {
        throw new Error('Failed to import users');
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const intakeSqliteClient = await getIntake24SQLiteClient();
      const [survey] = await intakeSqliteClient.findMany<SyncSystemSurveyResponseSnake, 'id' | 'slug'>('system_surveys', { select: ['id', 'slug'], where: { slug: surveyId }, take: 1 });

      await intakeSqliteClient.$transaction(async (tx) => {
        // getSurveyRespondentPermission
        const permissionName = `${survey?.slug?.toLowerCase()}/respondent`;
        const [permission] = await tx.findMany<SyncSystemPermissionResponseSnake, 'id'>('system_permissions', { select: ['id'], where: { name: permissionName }, take: 1 });
        const { id: permissionId } = permission;

        const userSurveyAliases = await tx.findMany<SyncSystemUserSurveyAliasResponseSnake>('system_user_survey_aliases', { where: { and: { survey_id: survey?.id, username: { in: payload.map(i => i?.username) } } }, take: 1000 });
        const permissionUsers = await tx.findMany<SyncSystemPermissionUserResponseSnake>('system_permission_user', { where: { permission_id: permissionId }, take: 1000 });

        const now = new Date().toISOString();
        const aliasRecords = [];
        const permissionRecords = [];

        for (const input of payload) {
          const { name, email, phone, username } = input;

          const alias = userSurveyAliases.find(alias => alias.username === username);
          let userId: number | undefined;
          if (alias?.user_id) {
            userId = Number(alias.user_id);
          }
          else {
            await tx.create('system_users', {
              name,
              email,
              phone,
              simple_name: name ? slugify(name, { replacement: ' ', lower: true }) : null,
              multi_factor_authentication: 0,
              email_notifications: 0,
              sms_notifications: 0,
              verified_at: null,
              disabled_at: null,
              version: uuidv4(),
              created_at: now,
              updated_at: now,
            });

            userId = Number(await tx.lastInsertId());

            aliasRecords.push({
              user_id: userId,
              survey_id: survey?.id,
              username,
              url_auth_token: randomString(32),
              version: uuidv4(),
              created_at: now,
              updated_at: now,
            });
          }

          const permissionUser = permissionUsers.find(pu => Number(pu.user_id) === userId && pu.permission_id === permissionId);
          if (!permissionUser) {
            permissionRecords.push({
              user_id: userId,
              permission_id: permissionId,
              version: uuidv4(),
              created_at: now,
              updated_at: now,
            });
          }
        }

        await Promise.all(aliasRecords.map(record => tx.create('system_user_survey_aliases', record)));
        await Promise.all(permissionRecords.map(record => tx.create('system_permission_user', record)));
      });
    }
  },

  surveyPublicList: async (): Promise<PublicSurveyEntry[]> => {
    try {
      const { status, body } = await tsRestClient.survey.browse();
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to fetch public surveys');
  },

  surveyPublicInfo: async (surveyId: string): Promise<PublicSurveyEntry> => {
    try {
      const { status, body } = await tsRestClient.survey.entry({
        params: { slug: surveyId },
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const [survey] = await sqliteQuery<{ id: string; slug: string; name: string; localeId: string; originatingUrl: string; supportEmail: string; genUserKey: string; allowGenUsers: boolean; authCaptcha: boolean }>(
        `SELECT "id", "slug", "name", "locale_id" AS "localeId", "originating_url" AS "originatingUrl",
        "support_email" AS "supportEmail", "gen_user_key" AS "genUserKey", "allow_gen_users" AS "allowGenUsers",
        "auth_captcha" AS "authCaptcha"
        FROM "system_surveys" AS "Survey"
        WHERE "Survey"."slug" LIKE ?
        LIMIT 1;`,
        [surveyId],
      );

      const { id, slug, name, localeId, originatingUrl, supportEmail, genUserKey, allowGenUsers, authCaptcha } = survey;
      return { id, slug, name, localeId, originatingUrl, supportEmail, openAccess: allowGenUsers && !genUserKey, authCaptcha };
    }

    throw new Error('Failed to fetch public survey info');
  },

  surveyInfo: async (surveyId: string): Promise<SurveyEntryResponse> => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.parameters({
        params: { slug: surveyId },
      });
      if (status === 200) {
        return body! as SurveyEntryResponse;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const [survey] = await sqliteQuery<SyncSystemSurveyResponse & {
        feedbackScheme: SyncSystemFeedbackSchemeResponse;
        locale: SyncSystemLocaleResponse;
        surveyScheme: SyncSystemSurveySchemeResponse;
      }>(
        `SELECT "Survey"."id", "Survey"."slug", "Survey"."name", "Survey"."state", "Survey"."start_date" AS "startDate",
          "Survey"."end_date" AS "endDate", "Survey"."survey_scheme_id" AS "surveySchemeId", "Survey"."locale_id" AS "localeId",
          "Survey"."allow_gen_users" AS "allowGenUsers", "Survey"."gen_user_key" AS "genUserKey",
          "Survey"."auth_url_domain_override" AS "authUrlDomainOverride", "Survey"."auth_url_token_charset" AS "authUrlTokenCharset",
          "Survey"."auth_url_token_length" AS "authUrlTokenLength", "Survey"."auth_captcha" AS "authCaptcha",
          "Survey"."suspension_reason" AS "suspensionReason", "Survey"."survey_monkey_url" AS "surveyMonkeyUrl",
          "Survey"."support_email" AS "supportEmail", "Survey"."originating_url" AS "originatingUrl", "Survey"."feedback_scheme_id" AS "feedbackSchemeId",
          "Survey"."number_of_submissions_for_feedback" AS "numberOfSubmissionsForFeedback", "Survey"."notifications", "Survey"."session",
          "Survey"."maximum_daily_submissions" AS "maximumDailySubmissions", "Survey"."maximum_total_submissions" AS "maximumTotalSubmissions",
          "Survey"."minimum_submission_interval" AS "minimumSubmissionInterval", "Survey"."version", "Survey"."survey_scheme_overrides" AS "surveySchemeOverrides",
          "Survey"."search_settings" AS "searchSettings", "Survey"."user_personal_identifiers" AS "userPersonalIdentifiers",
          "Survey"."user_custom_fields" AS "userCustomFields", "Survey"."owner_id" AS "ownerId", "Survey"."updated_at" AS "updatedAt",
          "Survey"."created_at" AS "createdAt", "surveyScheme"."id" AS "surveyScheme.id", "surveyScheme"."settings" AS "surveyScheme.settings",
          "surveyScheme"."meals" AS "surveyScheme.meals", "surveyScheme"."prompts" AS "surveyScheme.prompts", "feedbackScheme"."id" AS "feedbackScheme.id",
          "feedbackScheme"."cards" AS "feedbackScheme.cards", "feedbackScheme"."demographic_groups" AS "feedbackScheme.demographicGroups",
          "feedbackScheme"."henry_coefficients" AS "feedbackScheme.henryCoefficients", "feedbackScheme"."meals" AS "feedbackScheme.meals",
          "feedbackScheme"."outputs" AS "feedbackScheme.outputs", "feedbackScheme"."physical_data_fields" AS "feedbackScheme.physicalDataFields",
          "feedbackScheme"."sections" AS "feedbackScheme.sections", "feedbackScheme"."top_foods" AS "feedbackScheme.topFoods",
          "feedbackScheme"."type" AS "feedbackScheme.type", "locale"."id" AS "locale.id", "locale"."code" AS "locale.code",
          "locale"."respondent_language_id" AS "locale.respondentLanguageId"
        FROM "system_surveys" AS "Survey"
        LEFT OUTER JOIN "system_survey_schemes" AS "surveyScheme" ON "Survey"."survey_scheme_id" = "surveyScheme"."id"
        LEFT OUTER JOIN "system_feedback_schemes" AS "feedbackScheme" ON "Survey"."feedback_scheme_id" = "feedbackScheme"."id"
        LEFT OUTER JOIN "system_locales" AS "locale" ON "Survey"."locale_id" = "locale"."id"
        WHERE "Survey"."slug" = ? LIMIT 1;`,
        [surveyId],
      );

      if (!survey || !survey.locale || !survey.surveyScheme)
        throw new Error('Survey not found');

      const {
        id,
        slug,
        name,
        state: initialState,
        startDate,
        endDate,
        locale,
        surveyScheme,
        feedbackScheme,
        numberOfSubmissionsForFeedback,
        searchSettings,
        session,
        suspensionReason,
        surveyScheme: {
          prompts: surveySchemePrompts,
        },
        surveySchemeOverrides,

      } = survey;

      const {
        sortingAlgorithm: searchSortingAlgorithm,
        matchScoreWeight: searchMatchScoreWeight,
      } = JSON.parse(searchSettings || '{}') as SurveySearchSettings;

      let state: SurveyStatus;
      const today = new Date();
      if ((startDate || today) > today)
        state = 'notStarted';
      else if ((endDate || today) < today)
        state = 'completed';
      else state = (initialState || 'notStarted') as SurveyStatus;

      // @ts-expect-error TS doesn't narrow type based on previous check
      let jsonSurveySchemeOverrides: SchemeOverrides = {};
      try {
        jsonSurveySchemeOverrides = JSON.parse(jsonrepair(surveySchemeOverrides || '{}')) as SchemeOverrides;
      }
      catch (err) {
        console.error('Failed to parse survey scheme overrides, falling back to empty overrides.', err);
      }

      // @ts-expect-error TS doesn't narrow type based on previous check
      let jsonSurveySchemePrompts: RecallPrompts = {};
      try {
        jsonSurveySchemePrompts = JSON.parse(jsonrepair(surveySchemePrompts || '{}')) as RecallPrompts;
      }
      catch (err) {
        console.error('Failed to parse survey scheme prompts, falling back to empty prompts.', err, { surveySchemePrompts });
      }

      // @ts-expect-error TS doesn't narrow type based on previous check
      let jsonSession: SessionSettings = {};
      try {
        jsonSession = JSON.parse(jsonrepair(session || '{}')) as SessionSettings;
      }
      catch (err) {
        console.error('Failed to parse session settings, falling back to empty settings.', err);
      }

      // Merge survey's scheme overrides
      // Settings - merge
      const settings = {
        ...(JSON.parse(surveyScheme?.settings || '{}') as SchemeSettings),
        ...((jsonSurveySchemeOverrides)?.settings || {}),
      };
      // Meals - override whole list
      const jsonSurveySchemeOverrideMeals = typeof jsonSurveySchemeOverrides.meals === 'string'
        ? JSON.parse(jsonSurveySchemeOverrides.meals || '[]') as Meal[]
        : jsonSurveySchemeOverrides.meals;
      const jsonSurveySchemeMeals = JSON.parse(surveyScheme?.meals || '[]') as Meal[];
      const meals = jsonSurveySchemeOverrideMeals.length ? jsonSurveySchemeOverrideMeals : jsonSurveySchemeMeals;

      // Prompts - merge by Prompt ID & Prompt Name
      if (jsonSurveySchemeOverrides.prompts.length) {
        const flattenScheme = flattenSchemeWithSection(jsonSurveySchemePrompts);
        for (const prompt of jsonSurveySchemeOverrides.prompts) {
          const match = flattenScheme.find(
            item => item.id === prompt.id && item.name === prompt.name,
          );
          if (!match)
            continue;

          const { section } = match;

          if (isMealSection(section)) {
            const index = jsonSurveySchemePrompts.meals[section].findIndex(
              item => item.id === prompt.id && item.name === prompt.name,
            );
            if (index !== -1)
              jsonSurveySchemePrompts.meals[section].splice(index, 1, merge<SinglePrompt>(match, prompt));
          }
          else {
            const index = jsonSurveySchemePrompts[section].findIndex(
              item => item.id === prompt.id && item.name === prompt.name,
            );
            if (index !== -1)
              jsonSurveySchemePrompts[section].splice(index, 1, merge<SinglePrompt>(match, prompt));
          }
        }
      }

      // Create multi-prompt groups
      const prompts = groupSchemeMultiPrompts(jsonSurveySchemePrompts);

      return {
        id,
        slug: slug!,
        name: name!,
        state,
        locale: { ...locale, respondentLanguageId: locale.respondentLanguageId! },
        surveyScheme: { id: surveyScheme.id, meals: meals!, prompts, settings },
        feedbackScheme: feedbackScheme
          ? {
              ...feedbackScheme,
              type: (feedbackScheme.type || 'default') as FeedbackType,
              sections: JSON.parse(feedbackScheme.sections || '[]') as FeedbackSection[],
              topFoods: JSON.parse(feedbackScheme.topFoods || '{}') as TopFoods,
              outputs: JSON.parse(feedbackScheme.outputs || '[]') as FeedbackOutput[],
              physicalDataFields: JSON.parse(feedbackScheme.physicalDataFields || '[]') as FeedbackPhysicalDataField[],
              demographicGroups: JSON.parse(feedbackScheme.demographicGroups || '[]') as DemographicGroup[],
              henryCoefficients: JSON.parse(feedbackScheme.henryCoefficients || '[]') as HenryCoefficient[],
              meals: JSON.parse(feedbackScheme.meals || '{}') as FeedbackMeals,
              cards: (JSON.parse(feedbackScheme?.cards || '[]') as Card[]).map(card => ({
                ...card,
                image: `${`imagesBaseUrl`}/feedback/${card.image}.jpg`,
              })),
            }
          : undefined,
        numberOfSubmissionsForFeedback: numberOfSubmissionsForFeedback!,
        session: jsonSession,
        suspensionReason: suspensionReason!,
        searchSortingAlgorithm,
        searchMatchScoreWeight,
      };
    }

    throw new Error('Failed to fetch survey info');
  },

  userInfo: async (surveyId: string): Promise<SurveyUserInfoResponse> => {
    const tzOffset = new Date().getTimezoneOffset();

    try {
      const { status, body } = await tsRestClient.surveyRespondent.userInfo({
        params: { slug: surveyId },
        query: { tzOffset },
      });
      if (status === 200) {
        return body! as SurveyUserInfoResponse;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const increment = 0;
      const profile = useUser()?.profile;

      const [survey] = await sqliteQuery<SyncSystemSurveyResponse>(
        `SELECT "id", "feedback_scheme_id" AS "feedbackSchemeId", "maximum_total_submissions" AS "maximumTotalSubmissions",
          "maximum_daily_submissions" AS "maximumDailySubmissions", "number_of_submissions_for_feedback" AS "numberOfSubmissionsForFeedback"
          FROM "system_surveys" AS "Survey"
          WHERE "Survey"."slug" = ? LIMIT 1;`,
        [surveyId],
      );

      const {
        id: _surveyId,
        feedbackSchemeId,
        maximumTotalSubmissions = 0,
        maximumDailySubmissions = 0,
        numberOfSubmissionsForFeedback = 0,
      } = survey;

      const [user] = await sqliteQuery<SyncSystemUserResponse & { customFields: SyncSystemUserCustomFieldResponse[] }>(
        `SELECT "User"."id", "User"."name",
          "customFields"."id" AS "customFields.id", "customFields"."name" AS "customFields.name",
          "customFields"."value" AS "customFields.value", "customFields"."public" AS "customFields.public"
        FROM "system_users" AS "User"
        LEFT OUTER JOIN "system_user_custom_fields" AS "customFields" ON "User"."id" = "customFields"."user_id"
        WHERE "User"."id" = ?;`,
        [profile?.userId],
      );

      if (!user) {
        throw new Error('User not found');
      }

      const userCustomFields = await sqliteQuery<SyncSystemUserCustomFieldResponse>(
        `SELECT "customFields"."id" AS "customFields.id", "customFields"."name" AS "customFields.name",
          "customFields"."value" AS "customFields.value", "customFields"."public" AS "customFields.public"
        FROM "system_user_custom_fields" AS "customFields"
        WHERE "customFields"."user_id" = ?;`,
        [profile?.userId],
      );

      const { id: _userId, name } = user!;
      const userFeedbackDisabled = ['0', 'false'].includes(userCustomFields.find(field => field.name === 'it24:feedback')?.value ?? 'true');

      const customFields = userCustomFields.reduce((acc, item) => {
        acc[item?.name || ''] = item.public ? (item.value || '') : '[X]';

        return acc;
      }, {} as Record<string, string>);

      const clientStartOfDay = addMinutes(startOfDay(new Date()), tzOffset * -1);
      const clientEndOfDay = addDays(clientStartOfDay, 1);

      let [[{ count: totalSubmissions }], [{ count: daySubmissions }]] = await Promise.all([
        sqliteQuery<{ count: number }>(
          `SELECT count(*) AS "count" FROM "system_survey_submissions" AS "SurveySubmission"
          WHERE "SurveySubmission"."survey_id" = ? AND "SurveySubmission"."user_id" = ?;`,
          [_surveyId, _userId],
        ),
        sqliteQuery<{ count: number }>(
          `SELECT count(*) AS "count" FROM "system_survey_submissions" AS "SurveySubmission"
          WHERE "SurveySubmission"."survey_id" = ? AND "SurveySubmission"."user_id" = ? AND (
            "SurveySubmission"."submission_time" >= ? AND
            "SurveySubmission"."submission_time" < ?
          );`,
          [_surveyId, _userId, clientStartOfDay.toISOString(), clientEndOfDay.toISOString()],
        ),
      ]);

      if (increment) {
        totalSubmissions = totalSubmissions + increment;
        daySubmissions = daySubmissions + increment;
      }

      return {
        userId: _userId,
        name: name!,
        customFields,
        submissions: totalSubmissions,
        showFeedback: !!(!userFeedbackDisabled && feedbackSchemeId && totalSubmissions >= numberOfSubmissionsForFeedback),
        maximumTotalSubmissionsReached:
          maximumTotalSubmissions !== null && totalSubmissions >= maximumTotalSubmissions,
        maximumDailySubmissionsReached:
          maximumDailySubmissions !== null && daySubmissions >= maximumDailySubmissions,
      };
    }

    throw new Error('Failed to fetch user info');
  },

  getUserSession: async (surveyId: string): Promise<SurveyUserSessionResponse | undefined> => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.getSession({
        params: { slug: surveyId },
      });
      if (status === 200) {
        return body! as SurveyUserSessionResponse;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const { userId } = useUser()?.profile || {};

      const [{ id: _surveyId }] = await sqliteQuery<SyncSystemSurveyResponse>(
        `select s.* from system_surveys s where s.slug = ?`,
        [surveyId],
      );

      const [session] = await sqliteQuery<SyncSystemUserSurveySessionResponse>(
        `SELECT * FROM system_user_survey_sessions WHERE survey_id = ? AND user_id = ?`,
        [_surveyId, userId],
      );

      return session as SurveyUserSessionResponse;
    }

    throw new Error('Failed to fetch user session');
  },

  startUserSession: async (surveyId: string, session: SurveyState) => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.startSession({
        params: { slug: surveyId },
        body: { session: { ...session, schemeId: `${session.schemeId}` } },
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const { userId } = useUser()?.profile || {};
      const { uxSessionId } = session;

      const [{ id: _surveyId }] = await sqliteQuery<SyncSystemSurveyResponse>(
        `select s.* from system_surveys s where s.slug = ?`,
        [surveyId],
      );

      const existing = await sqliteQuery<{ id: string }>(
        `SELECT id FROM system_user_survey_sessions WHERE survey_id = ? AND user_id = ?`,
        [_surveyId, userId],
      );

      if (existing && existing.length > 0) {
        // Update existing record
        await sqliteQuery(`
          UPDATE system_user_survey_sessions
          SET session_data = ?,
              updated_at = ?,
              version = ?
          WHERE survey_id = ? AND user_id = ?
        `, [
          JSON.stringify(session),
          new Date().toISOString(),
          uuidv4(),
          _surveyId,
          userId,
        ]);
      }
      else {
        // Insert new record
        await sqliteQuery(`
          INSERT INTO system_user_survey_sessions (
              id, user_id, survey_id, session_data, created_at, updated_at, version
          ) VALUES (
              ?, ?, ?, ?, ?, ?, ?
          )
        `, [
          uxSessionId,
          userId,
          _surveyId,
          JSON.stringify(session),
          new Date().toISOString(),
          new Date().toISOString(),
          uuidv4(),
        ]);
      }

      return undefined as any;
    }

    throw new Error('Failed to start user session');
  },

  saveUserSession: async (surveyId: string, session: SurveyState) => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.saveSession({
        params: { slug: surveyId },
        body: { session: { ...session, schemeId: `${session.schemeId}` } },
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const { userId } = useUser()?.profile || {};
      const { uxSessionId } = session;

      const [{ id: _surveyId }] = await sqliteQuery<SyncSystemSurveyResponse>(
        `select s.* from system_surveys s where s.slug = ?`,
        [surveyId],
      );

      console.log(`Saving user session for survey: ${_surveyId}, user: ${userId}`);

      const existing = await sqliteQuery<{ id: string }>(
        `SELECT id FROM system_user_survey_sessions WHERE survey_id = ? AND user_id = ?`,
        [_surveyId, userId],
      );

      if (existing && existing.length > 0) {
        // Update existing record
        await sqliteQuery(`
          UPDATE system_user_survey_sessions
          SET session_data = ?,
              updated_at = ?,
              version = ?
          WHERE survey_id = ? AND user_id = ?
        `, [
          JSON.stringify(session),
          new Date().toISOString(),
          uuidv4(),
          _surveyId,
          userId,
        ]);
      }
      else {
        // Insert new record
        await sqliteQuery(`
          INSERT INTO system_user_survey_sessions (
              id, user_id, survey_id, session_data, created_at, updated_at, version
          ) VALUES (
              ?, ?, ?, ?, ?, ?, ?
          )
        `, [
          uxSessionId,
          userId,
          _surveyId,
          JSON.stringify(session),
          new Date().toISOString(),
          new Date().toISOString(),
          uuidv4(),
        ]);
      }

      return undefined as any;
    }

    throw new Error('Failed to save user session');
  },

  clearUserSession: async (surveyId: string, sessionId?: string) => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.clearSession({
        params: { slug: surveyId, sessionId },
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to clear user session');
  },

  submit: async (surveyId: string, submission: SurveyState): Promise<SurveySubmissionResponse> => {
    const tzOffset = new Date().getTimezoneOffset();

    try {
      const { status, body } = await tsRestClient.surveyRespondent.submission({
        params: { slug: surveyId },
        query: { tzOffset },
        body: { submission },
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      const userId = useUser()?.profile?.userId;
      const surveyState = { ...submission, userAgent: window.navigator.userAgent };

      const [survey]: (SyncSystemSurveyResponse & { surveyScheme: SyncSystemSurveySchemeResponse })[] = await sqliteQuery(`
        SELECT "Survey"."id", "Survey"."name", "Survey"."feedback_scheme_id" AS "feedbackSchemeId",
          "Survey"."maximum_total_submissions" AS "maximumTotalSubmissions",
          "Survey"."maximum_daily_submissions" AS "maximumDailySubmissions",
          "Survey"."notifications",
          "Survey"."number_of_submissions_for_feedback" AS "numberOfSubmissionsForFeedback",
          "Survey"."session", "surveyScheme"."id" AS "surveyScheme.id",
          "surveyScheme"."prompts" AS "surveyScheme.prompts"
        FROM "system_surveys" AS "Survey"
        INNER JOIN "system_survey_schemes" AS "surveyScheme" ON "Survey"."survey_scheme_id" = "surveyScheme"."id"
        WHERE "Survey"."slug" = ? LIMIT 1;
      `, [surveyId]);

      const { id: _surveyId } = survey;
      const _submission = { id: uuidv4(), submissionTime: new Date() };
      const state = { ...surveyState, ..._submission };

      const { uxSessionId: sessionId, recallDate, startTime, endTime, userAgent } = state;

      const [__survey]: {
        id: string;
        notifications: string;
        searchSettings: string;
        locale: {
          id: string;
          code: string;
        };
        surveyScheme: {
          id: string;
          prompts: string;
        };
      }[] = await sqliteQuery(`
        SELECT "Survey"."id", "Survey"."notifications", "Survey"."search_settings" AS "searchSettings",
          "locale"."id" AS "locale.id", "locale"."code" AS "locale.code", "surveyScheme"."id" AS "surveyScheme.id",
          "surveyScheme"."prompts" AS "surveyScheme.prompts"
        FROM "system_surveys" AS "Survey"
        INNER JOIN "system_locales" AS "locale" ON "Survey"."locale_id" = "locale"."id"
        INNER JOIN "system_survey_schemes" AS "surveyScheme" ON "Survey"."survey_scheme_id" = "surveyScheme"."id"
        WHERE "Survey"."id" = ?;
      `, [_surveyId]);

      const [__submission]: { id: string }[] = await sqliteQuery(`
        SELECT "id" FROM "system_survey_submissions" AS "SurveySubmission"
        WHERE "SurveySubmission"."survey_id" = ? AND "SurveySubmission"."user_id" = ?
          AND "SurveySubmission"."session_id" = ? LIMIT 1;
      `, [_surveyId, userId, sessionId]);

      if (!__survey || !__survey.locale || !__survey.surveyScheme) {
        throw new Error('Survey not found');
      }

      const {
        locale: { code: localeCode },
        surveyScheme: {
          prompts: {
            preMeals,
            postMeals,
            meals: { foods, preFoods, postFoods },
          },
        },
      } = merge(omit(__survey, ['surveyScheme.prompts']), { surveyScheme: { prompts: JSON.parse(__survey.surveyScheme.prompts) as RecallPrompts } });

      const submissionCustomPrompts = [...preMeals, ...postMeals]
        .filter(({ type }) => type === 'custom')
        .map(({ id }) => id);

      const mealCustomPrompts = [...preFoods, ...postFoods]
        .filter(({ type }) => type === 'custom')
        .map(({ id }) => id);

      const foodCustomPrompts = [
        ...foods.filter(({ type }) => type === 'custom').map(({ id }) => id),
        ...[...preMeals, ...postMeals].filter(({ component, type }) => type === 'custom' && component === 'aggregate-choice-prompt').map(({ id }) => id),
      ];

      // Insert submission

      const submissionTime = state.submissionTime ?? new Date();
      const submissionId = state.id ?? uuidv4();

      if (!startTime || !endTime) {
        throw new Error('Invalid submission, missing start or end time');
      }

      const submissionCreatedAt = new Date();
      const submissionStartTime = startTime instanceof Date ? startTime.toISOString() : startTime;
      const submissionEndTime = endTime instanceof Date ? endTime.toISOString() : endTime;
      const submissionTimestamp = submissionTime instanceof Date ? submissionTime.toISOString() : submissionTime;
      const submissionRecallDate = (recallDate as any) instanceof Date ? (recallDate as Date | null)?.toISOString() : recallDate;

      await sqliteQuery(`
        INSERT INTO "system_survey_submissions" (
          "id","survey_id","user_id","start_time","end_time","submission_time","recall_date","session_id","user_agent","version","updated_at","created_at")
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?);
      `, [submissionId, _surveyId, userId, submissionStartTime, submissionEndTime, submissionTimestamp, submissionRecallDate, sessionId, userAgent, uuidv4(), submissionCreatedAt.toISOString(), submissionCreatedAt.toISOString()]);

      const submissionCustomFieldInputs = collectCustomAnswers(
        'surveySubmissionId',
        submissionId,
        state.customPromptAnswers,
        submissionCustomPrompts,
      );

      const mealInputs = state.meals.map(({ name: { en: name }, time, duration }) => ({
        id: uuidv4(),
        surveySubmissionId: submissionId,
        name,
        hours: time?.hours ?? 0,
        minutes: time?.minutes ?? 0,
        duration,
      }));

      const { foodCodes, groupCodes } = state.meals.reduce<FoodCodes>(
        (acc, meal) => {
          const { foodCodes, groupCodes } = collectFoodCodes(meal.foods);
          acc.foodCodes.push(...foodCodes);
          acc.groupCodes.push(...groupCodes);

          return acc;
        },
        { foodCodes: [], groupCodes: ['0'] },
      );

      // insert bulk from `submissionCustomFieldInputs`
      // INSERT INTO "survey_submission_custom_fields" ("id","survey_submission_id","name","value","version","updated_at") VALUES ('66cb4efe-27e7-4ffe-9c34-156cc735cbd2','068c64af-4c15-4174-afa6-5ea1c2eff2b3','ask-if-usual-amount','Less',gen_random_uuid(),CURRENT_TIMESTAMP),('cb28132f-41e1-4a89-adc2-ab67eced8a7b','068c64af-4c15-4174-afa6-5ea1c2eff2b3','ask-if-usual-amount-reason-less','Don’t know',gen_random_uuid(),CURRENT_TIMESTAMP),('e950682b-0f7b-49e7-b0f1-5acc9bb935eb','068c64af-4c15-4174-afa6-5ea1c2eff2b3','ask-about-diet','Not on a special diet',gen_random_uuid(),CURRENT_TIMESTAMP) RETURNING "id","survey_submission_id","name","value","version","updated_at";
      if (submissionCustomFieldInputs.length > 0) {
        const values = submissionCustomFieldInputs.map(() => '(?,?,?,?,?,?)').join(',');
        const params = submissionCustomFieldInputs.reduce((acc, { id, surveySubmissionId, name, value }) => {
          acc.push(id, surveySubmissionId, name, value, uuidv4(), submissionCreatedAt.toISOString());
          return acc;
        }, [] as any[]);

        await sqliteQuery(`
          INSERT INTO "system_survey_submission_custom_fields" (
            "id","survey_submission_id","name","value","version","updated_at")
            VALUES ${values};
        `, params);
      }

      // insert bulk from `mealInputs`
      // INSERT INTO "survey_submission_meals" ("id","survey_submission_id","hours","minutes","name","duration","version","updated_at") VALUES ('230ffb39-7a3d-435e-85aa-cdddd6207529','068c64af-4c15-4174-afa6-5ea1c2eff2b3',8,0,'Breakfast',NULL,gen_random_uuid(),CURRENT_TIMESTAMP) RETURNING "id","survey_submission_id","hours","minutes","name","duration","version","updated_at";
      if (mealInputs.length > 0) {
        const values = mealInputs.map(() => '(?,?,?,?,?,?,?,?)').join(',');
        const params = mealInputs.reduce((acc, { id, surveySubmissionId, hours, minutes, name, duration }) => {
          acc.push(id, surveySubmissionId, hours, minutes, name, duration, uuidv4(), submissionCreatedAt.toISOString());
          return acc;
        }, [] as any[]);

        await sqliteQuery(`
          INSERT INTO "system_survey_submission_meals" (
            "id","survey_submission_id","hours","minutes","name","duration","version","updated_at")
            VALUES ${values};
        `, params);
      }

      // SELECT "FoodLocal"."id", "FoodLocal"."food_code" AS "foodCode", "FoodLocal"."locale_id" AS "localeId", "FoodLocal"."name", "FoodLocal"."simple_name" AS "simpleName", "FoodLocal"."alt_names" AS "altNames", "FoodLocal"."tags", "FoodLocal"."version", "FoodLocal"."updated_at" AS "updatedAt", "main"."code" AS "main.code", "main"."name" AS "main.name", "main"."food_group_id" AS "main.foodGroupId", "main"."version" AS "main.version", "main"."updated_at" AS "main.updatedAt", "nutrientRecords"."id" AS "nutrientRecords.id", "nutrientRecords"."updated_at" AS "nutrientRecords.updatedAt", "nutrientRecords"."version" AS "nutrientRecords.version", "nutrientRecords"."nutrient_table_id" AS "nutrientRecords.nutrientTableId", "nutrientRecords"."nutrient_table_record_id" AS "nutrientRecords.nutrientTableRecordId", "nutrientRecords"."name" AS "nutrientRecords.name", "nutrientRecords"."local_name" AS "nutrientRecords.localName", "nutrientRecords->fields"."id" AS "nutrientRecords.fields.id", "nutrientRecords->fields"."nutrient_table_record_id" AS "nutrientRecords.fields.nutrientTableRecordId", "nutrientRecords->fields"."updated_at" AS "nutrientRecords.fields.updatedAt", "nutrientRecords->fields"."version" AS "nutrientRecords.fields.version", "nutrientRecords->fields"."name" AS "nutrientRecords.fields.name", "nutrientRecords->fields"."value" AS "nutrientRecords.fields.value", "nutrientRecords->nutrients"."id" AS "nutrientRecords.nutrients.id", "nutrientRecords->nutrients"."nutrient_table_record_id" AS "nutrientRecords.nutrients.nutrientTableRecordId", "nutrientRecords->nutrients"."nutrient_type_id" AS "nutrientRecords.nutrients.nutrientTypeId", "nutrientRecords->nutrients"."units_per_100g" AS "nutrientRecords.nutrients.unitsPer100g", "nutrientRecords->nutrients"."updated_at" AS "nutrientRecords.nutrients.updatedAt", "nutrientRecords->nutrients"."version" AS "nutrientRecords.nutrients.version" FROM "food_locals" AS "FoodLocal" LEFT OUTER JOIN "foods" AS "main" ON "FoodLocal"."food_code" = "main"."code" LEFT OUTER JOIN ( "foods_nutrients" AS "nutrientRecords->FoodNutrient" INNER JOIN "nutrient_table_records" AS "nutrientRecords" ON "nutrientRecords"."id" = "nutrientRecords->FoodNutrient"."nutrient_table_record_id") ON "FoodLocal"."id" = "nutrientRecords->FoodNutrient"."food_local_id" LEFT OUTER JOIN "nutrient_table_record_fields" AS "nutrientRecords->fields" ON "nutrientRecords"."id" = "nutrientRecords->fields"."nutrient_table_record_id" LEFT OUTER JOIN "nutrient_table_record_nutrients" AS "nutrientRecords->nutrients" ON "nutrientRecords"."id" = "nutrientRecords->nutrients"."nutrient_table_record_id" WHERE "FoodLocal"."food_code" IN ('BSRC') AND "FoodLocal"."locale_id" = 'en_AU';
      let foodRecords: FoodLocal[] = [];
      if (foodCodes.length > 0) {
        const placeholders = foodCodes.map(() => '?').join(',');
        foodRecords = await sqliteQuery(`
          SELECT "FoodLocal"."id", "FoodLocal"."food_code" AS "foodCode",
            "FoodLocal"."locale_id" AS "localeId", "FoodLocal"."name",
            "FoodLocal"."simple_name" AS "simpleName", "FoodLocal"."alt_names" AS "altNames",
            "FoodLocal"."tags", "FoodLocal"."version", "FoodLocal"."updated_at" AS "updatedAt",
            "main"."code" AS "main.code", "main"."name" AS "main.name", "main"."food_group_id" AS "main.foodGroupId",
            "main"."version" AS "main.version", "main"."updated_at" AS "main.updatedAt",
            "nutrientRecords"."id" AS "nutrientRecords.id", "nutrientRecords"."updated_at" AS "nutrientRecords.updatedAt",
            "nutrientRecords"."version" AS "nutrientRecords.version", "nutrientRecords"."nutrient_table_id" AS "nutrientRecords.nutrientTableId",
            "nutrientRecords"."nutrient_table_record_id" AS "nutrientRecords.nutrientTableRecordId",
            "nutrientRecords"."name" AS "nutrientRecords.name", "nutrientRecords"."local_name" AS "nutrientRecords.localName",
            "nutrientRecords->fields"."id" AS "nutrientRecords.fields.id",
            "nutrientRecords->fields"."nutrient_table_record_id" AS "nutrientRecords.fields.nutrientTableRecordId",
            "nutrientRecords->fields"."updated_at" AS "nutrientRecords.fields.updatedAt",
            "nutrientRecords->fields"."version" AS "nutrientRecords.fields.version",
            "nutrientRecords->fields"."name" AS "nutrientRecords.fields.name", "nutrientRecords->fields"."value" AS "nutrientRecords.fields.value",
            "nutrientRecords->nutrients"."id" AS "nutrientRecords.nutrients.id", "nutrientRecords->nutrients"."nutrient_table_record_id" AS "nutrientRecords.nutrients.nutrientTableRecordId",
            "nutrientRecords->nutrients"."nutrient_type_id" AS "nutrientRecords.nutrients.nutrientTypeId",
            "nutrientRecords->nutrients"."units_per_100g" AS "nutrientRecords.nutrients.unitsPer100g",
            "nutrientRecords->nutrients"."updated_at" AS "nutrientRecords.nutrients.updatedAt",
            "nutrientRecords->nutrients"."version" AS "nutrientRecords.nutrients.version"
          FROM "food_food_locals" AS "FoodLocal"
          LEFT OUTER JOIN "food_foods" AS "main" ON "FoodLocal"."food_code" = "main"."code"
          LEFT OUTER JOIN (
            "food_foods_nutrients" AS "nutrientRecords->FoodNutrient"
            INNER JOIN "food_nutrient_table_records" AS "nutrientRecords" ON "nutrientRecords"."id" = "nutrientRecords->FoodNutrient"."nutrient_table_record_id"
          ) ON "FoodLocal"."id" = "nutrientRecords->FoodNutrient"."food_local_id"
          LEFT OUTER JOIN "food_nutrient_table_record_fields" AS "nutrientRecords->fields" ON "nutrientRecords"."id" = "nutrientRecords->fields"."nutrient_table_record_id"
          LEFT OUTER JOIN "food_nutrient_table_record_nutrients" AS "nutrientRecords->nutrients" ON "nutrientRecords"."id" = "nutrientRecords->nutrients"."nutrient_table_record_id"
          WHERE "FoodLocal"."food_code" IN (${placeholders}) AND "FoodLocal"."locale_id" = ?;
        `, [...foodCodes, localeCode]);
      }

      // SELECT "FoodGroup"."id", "FoodGroup"."updated_at" AS "updatedAt", "FoodGroup"."version", "FoodGroup"."name", "localGroups"."id" AS "localGroups.id", "localGroups"."food_group_id" AS "localGroups.foodGroupId", "localGroups"."updated_at" AS "localGroups.updatedAt", "localGroups"."version" AS "localGroups.version", "localGroups"."locale_id" AS "localGroups.localeId", "localGroups"."name" AS "localGroups.name" FROM "food_groups" AS "FoodGroup" LEFT OUTER JOIN "food_group_locals" AS "localGroups" ON "FoodGroup"."id" = "localGroups"."food_group_id" AND "localGroups"."locale_id" = 'en_AU' WHERE "FoodGroup"."id" IN ('0', '1');
      let foodGroups: FoodGroup[] = [];
      if (groupCodes.length > 0) {
        const placeholders = groupCodes.map(() => '?').join(',');
        foodGroups = await sqliteQuery(`
          SELECT "FoodGroup"."id", "FoodGroup"."updated_at" AS "updatedAt", "FoodGroup"."version",
            "FoodGroup"."name", "localGroups"."id" AS "localGroups.id", "localGroups"."food_group_id" AS "localGroups.foodGroupId",
            "localGroups"."updated_at" AS "localGroups.updatedAt", "localGroups"."version" AS "localGroups.version",
            "localGroups"."locale_id" AS "localGroups.localeId", "localGroups"."name" AS "localGroups.name"
          FROM "food_food_groups" AS "FoodGroup"
          LEFT OUTER JOIN "food_food_group_locals" AS "localGroups" ON "FoodGroup"."id" = "localGroups"."food_group_id" AND "localGroups"."locale_id" = ?
          WHERE "FoodGroup"."id" IN (${placeholders});
        `, [localeCode, ...groupCodes]);
      }

      const foodMap = foodRecords.reduce((acc, item) => {
        acc[item.foodCode!] = item;
        return acc;
      }, {} as Record<string, typeof foodRecords[0]>);

      const foodGroupMap = foodGroups.reduce((acc, item) => {
        acc[item.id] = item;
        return acc;
      }, {} as Record<string, typeof foodGroups[0]>);

      for (const [idx, mealState] of state.meals.entries()) {
        const { id: mealId } = mealInputs[idx];

        // Collect meal custom fields
        const mealCustomFieldInputs = collectCustomAnswers(
          'mealId',
          mealId,
          mealState.customPromptAnswers,
          mealCustomPrompts,
        );

        // Collect meal foods
        const collectedFoods = mealState.foods.reduce(
          collectFoods({ foods: foodMap, foodGroups: foodGroupMap, mealId }),
          {
            inputs: [],
            states: [],
            missingInputs: [],
            missingStates: [],
          },
        );

        console.log('Collected foods for meal', {
          foods: mealState.foods,
          foodMap,
          foodGroupMap,
          mealId,
          collectedFoods,
          mealCustomFieldInputs,
        });

        // INSERT INTO "survey_submission_foods" ("id","meal_id","index","code","english_name","local_name","ready_meal","search_term","portion_size_method_id","reasonable_amount","food_group_id","food_group_english_name","food_group_local_name","brand","nutrient_table_id","nutrient_table_code","barcode","version","updated_at") VALUES ('911ad37e-2f14-4ccb-a1b6-54d045a6ea89','230ffb39-7a3d-435e-85aa-cdddd6207529',0,'BSRC','Basmati rice','Basmati rice',false,'rice','as-served',true,'1','White bread/rolls','White bread/rolls',NULL,'AUSNUT','02A10386',NULL,gen_random_uuid(),CURRENT_TIMESTAMP) RETURNING "id","parent_id","meal_id","index","code","english_name","local_name","ready_meal","search_term","portion_size_method_id","reasonable_amount","food_group_id","food_group_english_name","food_group_local_name","brand","nutrient_table_id","nutrient_table_code","barcode","version","updated_at";
        if (collectedFoods.inputs.length > 0) {
          const values = collectedFoods.inputs.map(() => '(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)').join(',');
          const params = (collectedFoods.inputs as SyncSystemSurveySubmissionFoodResponse[]).reduce((acc, { mealId, index, code, englishName, localName, readyMeal, searchTerm, portionSizeMethodId, reasonableAmount, foodGroupId, foodGroupEnglishName, foodGroupLocalName, brand, nutrientTableId, nutrientTableCode, barcode }) => {
            acc.push(uuidv4(), mealId, index, code, englishName, localName, readyMeal, searchTerm, portionSizeMethodId, reasonableAmount, foodGroupId, foodGroupEnglishName, foodGroupLocalName, brand, nutrientTableId, nutrientTableCode, barcode, uuidv4(), submissionCreatedAt.toISOString());
            return acc;
          }, [] as any[]);

          await sqliteQuery(`
            INSERT INTO "system_survey_submission_foods" ("id","meal_id","index","code","english_name","local_name","ready_meal","search_term","portion_size_method_id","reasonable_amount","food_group_id","food_group_english_name","food_group_local_name","brand","nutrient_table_id","nutrient_table_code","barcode","version","updated_at")
            VALUES ${values};
          `, params);
        }

        // SurveySubmissionMealCustomField.bulkCreate(mealCustomFieldInputs, { transaction });
        if (mealCustomFieldInputs.length > 0) {
          const values = mealCustomFieldInputs.map(() => '(?,?,?,?,?,CURRENT_TIMESTAMP)').join(',');
          const params = mealCustomFieldInputs.reduce((acc, { id, mealId, name, value }) => {
            acc.push(id, mealId, name, value, uuidv4());
            return acc;
          }, [] as any[]);

          await sqliteQuery(`
            INSERT INTO "system_survey_submission_meal_custom_fields" (
              "id","meal_id","name","value","version","updated_at")
              VALUES ${values};
          `, params);
        }

        // SurveySubmissionMissingFood.bulkCreate(collectedFoods.missingInputs, { transaction });
        if (collectedFoods.missingInputs.length > 0) {
          const values = collectedFoods.missingInputs.map(() => '(?,?,?,?,?,?,?,?,?,?,CURRENT_TIMESTAMP)').join(',');
          const params = (collectedFoods.missingInputs as SyncSystemSurveySubmissionMissingFoodResponse[]).reduce((acc, { mealId, index, name, brand, description, portionSize, leftovers, barcode }) => {
            acc.push(uuidv4(), mealId, index, name, brand, description, portionSize, leftovers, barcode, uuidv4());
            return acc;
          }, [] as any[]);

          await sqliteQuery(`
            INSERT INTO "system_survey_submission_missing_foods" (
              "id","meal_id","index","name","brand","description","portion_size","leftovers","barcode","version","updated_at")
              VALUES ${values};
          `, params);
        }

        // Process foods
        for (const [idx, foodState] of collectedFoods.states.entries()) {
          const { id: foodId } = collectedFoods.inputs[idx];

          const { customPromptAnswers } = foodState;

          // Collect food custom fields
          const foodCustomFieldInputs = collectCustomAnswers(
            'foodId',
            foodId,
            customPromptAnswers,
            foodCustomPrompts,
          );

          // Collect food composition fields & food composition nutrients
          const { fields, nutrients, portionSizes } = collectFoodCompositionData(
            foodId,
            foodState,
            foodMap,
          );

          const externalSources = collectExternalSources(foodId, 'food', foodState.external);

          // SurveySubmissionNutrient.bulkCreate(nutrients, { transaction })
          // INSERT INTO "survey_submission_nutrients" ("id","food_id","amount","nutrient_type_id","version","updated_at") VALUES ('1e5a8adf-1173-41fd-9014-51e65c7d3bca','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','2.2149','138',gen_random_uuid(),CURRENT_TIMESTAMP),('ad13467e-d0a0-48d7-b2d8-34b654175e18','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','43.41204','234',gen_random_uuid(),CURRENT_TIMESTAMP),('74b0311a-21c0-429c-9435-eac9be2e526d','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','25.102199999999996','142',gen_random_uuid(),CURRENT_TIMESTAMP),('be6de25e-aad5-4e80-8e36-0c17af8262d0','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','153',gen_random_uuid(),CURRENT_TIMESTAMP),('5eb3345a-8f5b-490e-8492-bf442b4709ef','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','52',gen_random_uuid(),CURRENT_TIMESTAMP),('658ccc4e-7077-4a3c-b0c2-39d16b2f5243','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.081213','125',gen_random_uuid(),CURRENT_TIMESTAMP),('b677042c-a82a-4715-906d-740555988ec6','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.14766','157',gen_random_uuid(),CURRENT_TIMESTAMP),('b891647e-6f8f-4fae-b7b8-f31a8a6a7e51','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','20',gen_random_uuid(),CURRENT_TIMESTAMP),('3e0b4bea-9da7-4eb5-8e7e-b47d4c5d840a','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.95979','152',gen_random_uuid(),CURRENT_TIMESTAMP),('0c158403-694d-4632-b39b-21b7f2c99df5','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','495.3993','238',gen_random_uuid(),CURRENT_TIMESTAMP),('ba05d8eb-cc24-4b81-a3eb-6d8ef5f4e70f','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','121',gen_random_uuid(),CURRENT_TIMESTAMP),('675d5621-56d7-4104-a0dd-9d477dd0d26b','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.33961800000000003','147',gen_random_uuid(),CURRENT_TIMESTAMP),('76937ff3-e1e2-4fdc-be20-dd5d06382bbe','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.007383','132',gen_random_uuid(),CURRENT_TIMESTAMP),('3338e4ce-c8de-4457-9f2b-fa24f70c2879','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','133',gen_random_uuid(),CURRENT_TIMESTAMP),('bebb5051-d062-4421-a406-790faddf6efa','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','116.94130154247001','1',gen_random_uuid(),CURRENT_TIMESTAMP),('efca7146-99a0-4778-b7a3-ff4cb1b1d099','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','233',gen_random_uuid(),CURRENT_TIMESTAMP),('015d9205-d594-4b2b-811c-73b63f87e58b','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','117',gen_random_uuid(),CURRENT_TIMESTAMP),('5d9908ff-de81-4041-91c8-e9181c3b3e55','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','26.50497','21',gen_random_uuid(),CURRENT_TIMESTAMP),('93d94c40-a29a-489c-89c4-7b29283416b8','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','229',gen_random_uuid(),CURRENT_TIMESTAMP),('7257cf74-7562-4a94-8884-a958a3aecff3','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','8.8596','141',gen_random_uuid(),CURRENT_TIMESTAMP),('a5446697-9242-48ca-baef-5ddec69dad31','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.014766','124',gen_random_uuid(),CURRENT_TIMESTAMP),('16c9eef3-be67-45a0-942f-25b08284ad6f','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','26.5788','13',gen_random_uuid(),CURRENT_TIMESTAMP),('7567531d-fc13-4ef8-8488-735cb77cf978','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','129',gen_random_uuid(),CURRENT_TIMESTAMP),('cabfd9bb-a35b-4064-91fb-d0c5681ec319','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','5.168099999999999','134',gen_random_uuid(),CURRENT_TIMESTAMP),('6da9fed9-d312-49b7-834e-0e1a3d7212d4','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.568491','128',gen_random_uuid(),CURRENT_TIMESTAMP),('a96abf6a-5313-41d4-a7e0-8e9782f9cd19','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','237',gen_random_uuid(),CURRENT_TIMESTAMP),('fb3f538a-ffa2-46f2-9b8c-d50fcd1749bb','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','489.4929','2',gen_random_uuid(),CURRENT_TIMESTAMP),('fb5228ad-9d74-4653-8cf5-a8ad2a8bcc27','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.7383','17',gen_random_uuid(),CURRENT_TIMESTAMP),('3f343c99-5f62-42c0-8baf-1dde584f1d53','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','1.8457499999999998','149',gen_random_uuid(),CURRENT_TIMESTAMP),('a7763fc2-0ceb-4d9f-abde-f1cc374395c4','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.07383','22',gen_random_uuid(),CURRENT_TIMESTAMP),('00be6969-f76b-411d-a0bc-7df7dd3e7a36','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','59',gen_random_uuid(),CURRENT_TIMESTAMP),('0f0bea6b-db23-45a6-a3ab-1dfa28d3fcb5','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','118',gen_random_uuid(),CURRENT_TIMESTAMP),('6bf6ad97-467b-4808-8688-2b4b88c57c38','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.07383','49',gen_random_uuid(),CURRENT_TIMESTAMP),('2a9df3e1-a8bb-4553-a6eb-20c7f1a373a9','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','236',gen_random_uuid(),CURRENT_TIMESTAMP),('3a8a3662-fbc3-4fe0-ba58-140bf1b034f2','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','230',gen_random_uuid(),CURRENT_TIMESTAMP),('f48401d9-6b2b-427d-b73e-9f0c282f01fa','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','5.9064','140',gen_random_uuid(),CURRENT_TIMESTAMP),('0b3b6496-6e6d-461d-ad15-f7e1203b1c3e','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','26.5788','240',gen_random_uuid(),CURRENT_TIMESTAMP),('2d43b02d-704a-4098-b1ea-3c3f8df0ec9f','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','130',gen_random_uuid(),CURRENT_TIMESTAMP),('f8d44741-503d-4187-ba7c-222c677295a9','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','5.168099999999999','135',gen_random_uuid(),CURRENT_TIMESTAMP),('4dc836c7-b765-4846-8681-b2a4f5177adf','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','5.168099999999999','162',gen_random_uuid(),CURRENT_TIMESTAMP),('0d1f0d9b-fd39-4bbb-b49e-adb77b3028fc','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.011074499999999998','123',gen_random_uuid(),CURRENT_TIMESTAMP),('d1d1a696-6c81-4fa2-9b49-9176248801f1','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','50',gen_random_uuid(),CURRENT_TIMESTAMP),('74ba1a12-f7d5-4427-b327-e1730d58c100','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','28.793699999999998','127',gen_random_uuid(),CURRENT_TIMESTAMP),('ed0d23a0-e30c-4f0e-b9b9-60944d1c00cf','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','1.9934100000000001','11',gen_random_uuid(),CURRENT_TIMESTAMP),('f77a6b53-b837-4da1-bcf5-22a8008381cb','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0.04429799999999999','143',gen_random_uuid(),CURRENT_TIMESTAMP),('3467bbc2-fd85-485f-bb7b-fdd76455e638','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','231',gen_random_uuid(),CURRENT_TIMESTAMP),('4586ea68-68af-49bd-b3e8-74386b3dbb7d','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','158',gen_random_uuid(),CURRENT_TIMESTAMP),('82ca65b9-a73b-4d47-a3bd-deaa17d63ac5','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','114',gen_random_uuid(),CURRENT_TIMESTAMP),('78c4fadf-6930-4423-9341-08403c325fd6','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','171',gen_random_uuid(),CURRENT_TIMESTAMP),('c4fae938-3b1a-40a6-95fb-1ddbe7025f77','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','22.8873','139',gen_random_uuid(),CURRENT_TIMESTAMP),('e1902ebe-14dd-46c6-b605-f18010974b90','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','235',gen_random_uuid(),CURRENT_TIMESTAMP),('db7673c7-fdb1-4c8d-8a4f-b872b81e1009','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','51',gen_random_uuid(),CURRENT_TIMESTAMP),('3105619b-3077-47d2-a616-2f0b4117fa9c','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','26.5788','239',gen_random_uuid(),CURRENT_TIMESTAMP),('5b662f46-0222-4b2a-8feb-8440bdf57b30','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','131',gen_random_uuid(),CURRENT_TIMESTAMP),('59d39655-faf2-46bb-a4c7-2bf7894d5835','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','0','232',gen_random_uuid(),CURRENT_TIMESTAMP) RETURNING "id","food_id","amount","nutrient_type_id","version","updated_at";
          if (nutrients.length > 0) {
            const values = nutrients.map(() => '(?,?,?,?,?,CURRENT_TIMESTAMP)').join(',');
            const params = nutrients.reduce((acc, { id, foodId, amount, nutrientTypeId }) => {
              acc.push(id, foodId, amount, nutrientTypeId, uuidv4());
              return acc;
            }, [] as any[]);

            await sqliteQuery(`
              INSERT INTO "system_survey_submission_nutrients" ("id","food_id","amount","nutrient_type_id","version","updated_at")
              VALUES ${values};
            `, params);
          }

          // SurveySubmissionPortionSizeField.bulkCreate(portionSizes, { transaction })
          // INSERT INTO "survey_submission_portion_size_fields" ("id","food_id","name","value","version","updated_at") VALUES ('8c00de39-810b-462f-88d2-0125a96cfc7c','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','leftovers','false',gen_random_uuid(),CURRENT_TIMESTAMP),('ad1ef385-a69a-4846-b913-7e9f7a59ed06','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','leftoversImage','',gen_random_uuid(),CURRENT_TIMESTAMP),('468a0c2e-5080-4b5b-850d-43d0928fd282','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','leftovers-image-set','',gen_random_uuid(),CURRENT_TIMESTAMP),('71509308-d343-47dc-a3d8-cbf8a9177be6','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','leftoversWeight','0',gen_random_uuid(),CURRENT_TIMESTAMP),('6a230732-a142-41a8-b0d9-7e1868b6b0d9','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','leftoversChoiceIndex','',gen_random_uuid(),CURRENT_TIMESTAMP),('be98c4df-767b-47a4-8cf9-214eb1aee0e2','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','linkedQuantity','1',gen_random_uuid(),CURRENT_TIMESTAMP),('e1d8d65d-a962-4bc3-8fd5-c51606a83ce1','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','servingImage','/as_served/rice/RiceBo2.jpg',gen_random_uuid(),CURRENT_TIMESTAMP),('96b2e58c-00ac-49db-a5e2-4d84c016e701','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','serving-image-set','rice',gen_random_uuid(),CURRENT_TIMESTAMP),('1ff0614c-a3df-481b-b032-e92eada742c4','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','servingWeight','73.83',gen_random_uuid(),CURRENT_TIMESTAMP),('4ed504bc-4167-4aaa-b441-bf11f396ee9c','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','servingChoiceIndex','1',gen_random_uuid(),CURRENT_TIMESTAMP),('da4eb9cf-e872-4c2c-9b33-ef0cb7129674','6e1f67d3-8e5c-4e60-8549-ebf265e43d60','quantity','1',gen_random_uuid(),CURRENT_TIMESTAMP) RETURNING "id","food_id","name","value","version","updated_at";
          if (portionSizes.length > 0) {
            const values = portionSizes.map(() => '(?,?,?,?,?,?)').join(',');
            const params = portionSizes.reduce((acc, { foodId, name, value }) => {
              acc.push(uuidv4(), foodId, name, value, uuidv4(), submissionCreatedAt.toISOString());
              return acc;
            }, [] as any[]);

            await sqliteQuery(`
              INSERT INTO "system_survey_submission_portion_size_fields" ("id","food_id","name","value","version","updated_at")
              VALUES ${values};
            `, params);
          }

          // SurveySubmissionFoodCustomField.bulkCreate(foodCustomFieldInputs, { transaction })
          if (foodCustomFieldInputs.length > 0) {
            const values = foodCustomFieldInputs.map(() => '(?,?,?,?,?,?)').join(',');
            const params = (foodCustomFieldInputs as SyncSystemSurveySubmissionFoodCustomFieldResponse[]).reduce((acc, { id, foodId, name, value }) => {
              acc.push(id, foodId, name, value, uuidv4(), submissionCreatedAt.toISOString());
              return acc;
            }, [] as any[]);

            await sqliteQuery(`
              INSERT INTO "system_survey_submission_food_custom_fields" (
                "id","food_id","name","value","version","updated_at")
                VALUES ${values};
            `, params);
          }

          // SurveySubmissionField.bulkCreate(fields, { transaction });
          if (fields.length > 0) {
            const values = fields.map(() => '(?,?,?,?,?,?)').join(',');
            const params = (fields as SyncSystemSurveySubmissionFieldResponse[]).reduce((acc, rec) => {
              acc.push(rec.id, rec.foodId, rec.fieldName, rec.value, uuidv4(), submissionCreatedAt.toISOString());
              return acc;
            }, [] as any[]);

            await sqliteQuery(`
              INSERT INTO "system_survey_submission_fields" ("id","food_id","field_name","value","version","updated_at")
              VALUES ${values};
            `, params);
          }

          // SurveySubmissionExternalSource.bulkCreate(externalSources, { transaction });
          if (externalSources.length > 0) {
            const values = externalSources.map(() => '(?,?,?,?,?,?,?,?,?)').join(',');
            const params = (externalSources as SyncSystemSurveySubmissionExternalSourceResponse[]).reduce((acc, { id, foodId, foodType, source, searchTerm, type, data }) => {
              acc.push(id ?? uuidv4(), foodId, foodType, source, searchTerm, type, data, uuidv4(), submissionCreatedAt.toISOString());
              return acc;
            }, [] as any[]);

            await sqliteQuery(`
              INSERT INTO "system_survey_submission_external_sources" (
                "id","food_id","food_type","source","search_term","type","data","version","updated_at")
                VALUES ${values};
            `, params);
          }
        }

        // Process missing foods
        for (const [idx, foodState] of collectedFoods.missingStates.entries()) {
          const { id: foodId } = collectedFoods.missingInputs[idx];

          const externalSources = collectExternalSources(foodId, 'missing-food', foodState.external);
          if (externalSources.length) {
            // await SurveySubmissionExternalSource.bulkCreate(externalSources, { transaction });
            const values = externalSources.map(() => '(?,?,?,?,?,?,?,?,?)').join(',');
            const params = (externalSources as SyncSystemSurveySubmissionExternalSourceResponse[]).reduce((acc, { id, foodId, foodType, source, searchTerm, type, data }) => {
              acc.push(id ?? uuidv4(), foodId, foodType, source, searchTerm, type, data, uuidv4(), submissionCreatedAt.toISOString());
              return acc;
            }, [] as any[]);

            await sqliteQuery(`
              INSERT INTO "system_survey_submission_external_sources" (
                "id","food_id","food_type","source","search_term","type","data","version","updated_at")
                VALUES ${values};
            `, params);
          }
        }
      }

      return {
        name: survey.name,
        userId,
        submission: {
          id: submissionId,
          submissionTime: submissionCreatedAt,
        },
        submissions: 1,
        maximumDailySubmissionsReached: false,
        maximumTotalSubmissionsReached: false,
        showFeedback: false,
        customFields: {},
      } as SurveySubmissionResponse;
    }

    throw new Error('Failed to submit survey');
  },

  requestHelp: async (surveyId: string, payload: SurveyHelpRequest) => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.requestHelp({
        params: { slug: surveyId },
        body: payload,
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to request help');
  },

  storeRating: async (surveyId: string, payload: SurveyRatingRequest) => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.rating({
        params: { slug: surveyId },
        body: payload,
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to store rating');
  },
};
