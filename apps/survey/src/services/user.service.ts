import type { SurveySubmissionEntry, SyncSystemSurveyResponse, UserPhysicalDataResponse } from '@intake24/common/types/http';
import type { UserPhysicalData } from '@intake24/ui/feedback';
import { useUser } from '../stores/user';
import { sqliteQuery } from './sw.service';
import { tsRestClient } from './ts-rest.service';

export default {
  fetchPhysicalData: async (): Promise<UserPhysicalData> => {
    try {
      const { status, body } = await tsRestClient.user.profile.getPhysicalData();
      if (status === 200) {
        return body!;
      }
    }

    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    return undefined as any;
  },

  savePhysicalData: async (
    survey: string,
    input: UserPhysicalData,
  ): Promise<UserPhysicalDataResponse> => {
    try {
      const { status, body } = await tsRestClient.user.profile.setPhysicalData({
        body: input,
        query: { survey },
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

    return undefined as any;
  },

  submissions: async (survey: string | string[]): Promise<SurveySubmissionEntry[]> => {
    const profile = useUser()?.profile;

    try {
      const { status, body } = await tsRestClient.user.profile.submissions({
        query: { survey },
      });

      if (status === 200) {
        return body as SurveySubmissionEntry[];
      }
    }

    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      try {
        const [_survey] = await sqliteQuery<SyncSystemSurveyResponse>(
          `select s.* from system_surveys s where s.slug = ?`,
          [survey.toString()],
        );

        const submissions = await sqliteQuery<SurveySubmissionEntry>(
          `SELECT "SurveySubmission"."id", "SurveySubmission"."survey_id" AS "surveyId", "SurveySubmission"."user_id" AS "userId",
            "SurveySubmission"."start_time" AS "startTime", "SurveySubmission"."end_time" AS "endTime",
            "SurveySubmission"."submission_time" AS "submissionTime", "SurveySubmission"."recall_date" AS "recallDate",
            "SurveySubmission"."log", "SurveySubmission"."session_id" AS "sessionId", "SurveySubmission"."user_agent" AS "userAgent",
            "SurveySubmission"."version", "SurveySubmission"."updated_at" AS "updatedAt", "SurveySubmission"."created_at" AS "createdAt",
            "user"."id" AS "user.id", "user"."name" AS "user.name", "user"."email" AS "user.email", "user"."phone" AS "user.phone",
            "user"."simple_name" AS "user.simpleName", "user"."multi_factor_authentication" AS "user.multiFactorAuthentication",
            "user"."email_notifications" AS "user.emailNotifications", "user"."sms_notifications" AS "user.smsNotifications",
            "user"."verified_at" AS "user.verifiedAt", "user"."disabled_at" AS "user.disabledAt", "user"."version" AS "user.version",
            "user"."updated_at" AS "user.updatedAt", "user"."created_at" AS "user.createdAt", "user->aliases"."id" AS "user.aliases.id",
            "user->aliases"."user_id" AS "user.aliases.userId", "user->aliases"."survey_id" AS "user.aliases.surveyId",
            "user->aliases"."username" AS "user.aliases.username", "user->aliases"."url_auth_token" AS "user.aliases.urlAuthToken",
            "user->aliases"."version" AS "user.aliases.version", "user->aliases"."updated_at" AS "user.aliases.updatedAt",
            "user->aliases"."created_at" AS "user.aliases.createdAt", "user->customFields"."id" AS "user.customFields.id",
            "user->customFields"."user_id" AS "user.customFields.userId", "user->customFields"."name" AS "user.customFields.name",
            "user->customFields"."value" AS "user.customFields.value", "user->customFields"."public" AS "user.customFields.public",
            "user->customFields"."version" AS "user.customFields.version", "user->customFields"."updated_at" AS "user.customFields.updatedAt",
            "customFields"."id" AS "customFields.id", "customFields"."survey_submission_id" AS "customFields.surveySubmissionId",
            "customFields"."name" AS "customFields.name", "customFields"."value" AS "customFields.value", "customFields"."version" AS "customFields.version",
            "customFields"."updated_at" AS "customFields.updatedAt", "meals"."id" AS "meals.id", "meals"."survey_submission_id" AS "meals.surveySubmissionId",
            "meals"."hours" AS "meals.hours", "meals"."minutes" AS "meals.minutes", "meals"."name" AS "meals.name", "meals"."duration" AS "meals.duration",
            "meals"."version" AS "meals.version", "meals"."updated_at" AS "meals.updatedAt", "meals->customFields"."id" AS "meals.customFields.id",
            "meals->customFields"."meal_id" AS "meals.customFields.mealId", "meals->customFields"."name" AS "meals.customFields.name",
            "meals->customFields"."value" AS "meals.customFields.value", "meals->customFields"."version" AS "meals.customFields.version",
            "meals->customFields"."updated_at" AS "meals.customFields.updatedAt", "survey"."id" AS "survey.id", "survey"."slug" AS "survey.slug"
          FROM "system_survey_submissions" AS "SurveySubmission"
          LEFT OUTER JOIN "system_users" AS "user" ON "SurveySubmission"."user_id" = "user"."id"
          LEFT OUTER JOIN "system_user_survey_aliases" AS "user->aliases" ON "user"."id" = "user->aliases"."user_id" AND "user->aliases"."survey_id" = ? AND "user->aliases"."user_id" = ?
          LEFT OUTER JOIN "system_user_custom_fields" AS "user->customFields" ON "user"."id" = "user->customFields"."user_id"
          LEFT OUTER JOIN "system_survey_submission_custom_fields" AS "customFields" ON "SurveySubmission"."id" = "customFields"."survey_submission_id"
          LEFT OUTER JOIN "system_survey_submission_meals" AS "meals" ON "SurveySubmission"."id" = "meals"."survey_submission_id"
          LEFT OUTER JOIN "system_survey_submission_meal_custom_fields" AS "meals->customFields" ON "meals"."id" = "meals->customFields"."meal_id"
          LEFT OUTER JOIN "system_surveys" AS "survey" ON "SurveySubmission"."survey_id" = "survey"."id"
          WHERE "SurveySubmission"."survey_id" = ? AND "SurveySubmission"."user_id" = ?
          ORDER BY "submissionTime" ASC, "meals"."hours" ASC, "meals"."minutes" ASC;`,
          [_survey.id, profile?.userId, _survey.id, profile?.userId],
        );

        return submissions;
      }
      catch (err) {
        console.error('Error fetching survey submissions:', err);
        throw err;
      }
    }

    return [] as SurveySubmissionEntry[];
  },
};
