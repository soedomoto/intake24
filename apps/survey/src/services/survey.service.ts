import { addDays } from 'date-fns/addDays';
import { addMinutes } from 'date-fns/addMinutes';
import { startOfDay } from 'date-fns/startOfDay';
import slugify from 'slugify';
import { v4 } from 'uuid';
import type { DemographicGroup, FeedbackMeals, FeedbackOutput, FeedbackPhysicalDataField, FeedbackSection, FeedbackType, HenryCoefficient, TopFoods } from '@intake24/common/feedback';
import type { Card } from '@intake24/common/feedback/cards';
import type { SinglePrompt } from '@intake24/common/prompts/prompts';
import type { Meal, RecallPrompts, SchemeOverrides, SchemeSettings, SessionSettings, SurveySearchSettings, SurveyState, SurveyStatus } from '@intake24/common/surveys';
import { flattenSchemeWithSection, groupSchemeMultiPrompts, isMealSection } from '@intake24/common/surveys';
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
  SyncSystemFeedbackSchemeResponse,
  SyncSystemLocaleResponse,
  SyncSystemPermissionResponseSnake,
  SyncSystemPermissionUserResponseSnake,
  SyncSystemSurveyResponse,
  SyncSystemSurveyResponseSnake,
  SyncSystemSurveySchemeResponse,
  SyncSystemUserCustomFieldResponse,
  SyncSystemUserResponse,
  SyncSystemUserSurveyAliasResponseSnake,
  SyncSystemUserSurveySessionResponse,
} from '@intake24/common/types/http';
import type { GetJobParams } from '@intake24/common/types/jobs';
import { merge, randomString } from '@intake24/common/util';
import { useUser } from '../stores';
import { getIntake24SQLiteClient } from './sqlite.service';
import { sqliteQuery } from './sync.service';

import { tsRestClient } from './ts-rest.service';

export type GenerateUserPayload = {
  captcha?: string;
};

export type ImportUsersPayload = GetJobParams<'SurveyRespondentsBatchAdd'>;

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
              version: v4(),
              created_at: now,
              updated_at: now,
            });

            userId = Number(await tx.lastInsertId());

            aliasRecords.push({
              user_id: userId,
              survey_id: survey?.id,
              username,
              url_auth_token: randomString(32),
              version: v4(),
              created_at: now,
              updated_at: now,
            });
          }

          const permissionUser = permissionUsers.find(pu => Number(pu.user_id) === userId && pu.permission_id === permissionId);
          if (!permissionUser) {
            permissionRecords.push({
              user_id: userId,
              permission_id: permissionId,
              version: v4(),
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
      return undefined as any;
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

      const jsonSurveySchemeOverrides = JSON.parse(surveySchemeOverrides || '{}') as SchemeOverrides;
      const jsonSurveySchemePrompts = JSON.parse(surveySchemePrompts || '{}') as RecallPrompts;
      const jsonSession = JSON.parse(session || '{}') as SessionSettings;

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

      console.log(`Fetching user session for survey: ${_surveyId}, user: ${userId}`);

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

      console.log(`Starting user session for survey: ${_surveyId}, user: ${userId}`);

      const existing = await sqliteQuery<{ id: string }>(
        `SELECT id FROM system_user_survey_sessions WHERE survey_id = ? AND user_id = ?`,
        [_surveyId, userId],
      );

      if (existing && existing.length > 0) {
        // Update existing record
        await sqliteQuery(`
          UPDATE system_user_survey_sessions
          SET session_data = :session_data,
              updated_at = :updated_at,
              version = :version
          WHERE survey_id = :survey_id AND user_id = :user_id
        `, {
          ':session_data': JSON.stringify(session),
          ':updated_at': new Date().toISOString(),
          ':version': v4(),
          ':survey_id': _surveyId,
          ':user_id': userId,
        });
      }
      else {
        // Insert new record
        await sqliteQuery(`
          INSERT INTO system_user_survey_sessions (
              id, user_id, survey_id, session_data, created_at, updated_at, version
          ) VALUES (
              :id, :user_id, :survey_id, :session_data, :created_at, :updated_at, :version
          )
        `, {
          ':id': uxSessionId,
          ':user_id': userId,
          ':survey_id': _surveyId,
          ':session_data': JSON.stringify(session),
          ':created_at': new Date().toISOString(),
          ':updated_at': new Date().toISOString(),
          ':version': v4(),
        });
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
          SET session_data = :session_data,
              updated_at = :updated_at,
              version = :version
          WHERE survey_id = :survey_id AND user_id = :user_id
        `, {
          ':session_data': JSON.stringify(session),
          ':updated_at': new Date().toISOString(),
          ':version': v4(),
          ':survey_id': _surveyId,
          ':user_id': userId,
        });
      }
      else {
        // Insert new record
        await sqliteQuery(`
          INSERT INTO system_user_survey_sessions (
              id, user_id, survey_id, session_data, created_at, updated_at, version
          ) VALUES (
              :id, :user_id, :survey_id, :session_data, :created_at, :updated_at, :version
          )
        `, {
          ':id': uxSessionId,
          ':user_id': userId,
          ':survey_id': _surveyId,
          ':session_data': JSON.stringify(session),
          ':created_at': new Date().toISOString(),
          ':updated_at': new Date().toISOString(),
          ':version': v4(),
        });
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

      // const [survey] = await sqliteQuery(`
      //     SELECT "Survey"."id", "Survey"."feedback_scheme_id" AS "feedbackSchemeId", "Survey"."maximum_total_submissions" AS "maximumTotalSubmissions", "Survey"."maximum_daily_submissions" AS "maximumDailySubmissions", "Survey"."notifications", "Survey"."number_of_submissions_for_feedback" AS "numberOfSubmissionsForFeedback", "Survey"."session", "surveyScheme"."id" AS "surveyScheme.id", "surveyScheme"."prompts" AS "surveyScheme.prompts" FROM "surveys" AS "Survey" INNER JOIN "survey_schemes" AS "surveyScheme" ON "Survey"."survey_scheme_id" = "surveyScheme"."id" WHERE "Survey"."slug" = ? LIMIT 1;
      //   `, {
      //   '?': surveyId,
      // });

      return undefined as any;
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
