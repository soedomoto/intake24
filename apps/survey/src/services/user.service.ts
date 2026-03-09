import type { SurveySubmissionEntry, SyncSystemNutrientTypeResponse, SyncSystemSurveyResponse, SyncSystemSurveySubmissionCustomFieldResponse, SyncSystemSurveySubmissionFoodCustomFieldResponse, SyncSystemSurveySubmissionFoodResponse, SyncSystemSurveySubmissionMealCustomFieldResponse, SyncSystemSurveySubmissionMealResponse, SyncSystemSurveySubmissionMissingFoodResponse, SyncSystemSurveySubmissionNutrientResponse, SyncSystemSurveySubmissionPortionSizeFieldResponse, SyncSystemSurveySubmissionResponse, SyncSystemUserResponse, SyncSystemUserSurveyAliasResponse, UserPhysicalDataResponse } from '@intake24/common/types/http';

import type { UserPhysicalData } from '@intake24/ui/feedback';
import http from './http.service';
import { sqliteQuery } from './sync.service';
import { tsRestClient } from './ts-rest.service';

export default {
  fetchPhysicalData: async (): Promise<UserPhysicalData> => {
    const { data } = await http.get<UserPhysicalDataResponse>(`user/physical-data`);

    return (
      data ?? {
        birthdate: null,
        sex: null,
        weightKg: null,
        heightCm: null,
        physicalActivityLevelId: null,
        weightTarget: null,
      }
    );
  },

  savePhysicalData: async (
    survey: string,
    input: UserPhysicalData,
  ): Promise<UserPhysicalDataResponse> => {
    const { data } = await http.post<UserPhysicalDataResponse>(`user/physical-data`, input, {
      params: { survey },
    });
    return data;
  },

  submissions: async (survey: string | string[]): Promise<SurveySubmissionEntry[]> => {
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

      const [_survey] = await sqliteQuery<SyncSystemSurveyResponse>(
        `select s.* from system_surveys s where s.slug = ?`,
        [survey.toString()],
      );

      const submissions = await sqliteQuery<SyncSystemSurveySubmissionResponse>(
        `select ss.* from system_survey_submissions ss where ss.survey_id = ?`,
        [_survey.id],
      );

      const submissionCustomFields = await sqliteQuery<SyncSystemSurveySubmissionCustomFieldResponse>(
        `select sscf.* from system_survey_submission_custom_fields sscf where sscf.survey_submission_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissions.map(s => s.id))],
      );

      const users = await sqliteQuery<SyncSystemUserResponse>(
        `select u.* from system_users u where u.id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissions.map(s => s.userId))],
      );

      const userSurveyAliases = await sqliteQuery<SyncSystemUserSurveyAliasResponse>(
        `SELECT t.* FROM system_user_survey_aliases AS t
                  JOIN json_each(?) AS j ON (
                    json_extract(j.value, '$.userId') = t.user_id AND
                    json_extract(j.value, '$.surveyId') = t.survey_id
                  )`,
        [JSON.stringify(users.map(s => ({ userId: s.id, surveyId: _survey.id })))],
      );

      const submissionMeals = await sqliteQuery<SyncSystemSurveySubmissionMealResponse>(
        `select ssm.* from system_survey_submission_meals ssm where ssm.survey_submission_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissions.map(s => s.id))],
      );

      const submissionMealCustomFields = await sqliteQuery<SyncSystemSurveySubmissionMealCustomFieldResponse>(
        `select ssmcf.* from system_survey_submission_meal_custom_fields ssmcf where ssmcf.meal_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissionMeals.map(m => m.id))],
      );

      const submissionFoods = await sqliteQuery<SyncSystemSurveySubmissionFoodResponse>(
        `select ssmf.* from system_survey_submission_foods ssmf where ssmf.meal_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissionMeals.map(m => m.id))],
      );

      const submissionFoodCustomFields = await sqliteQuery<SyncSystemSurveySubmissionFoodCustomFieldResponse>(
        `select ssmf.* from system_survey_submission_food_custom_fields ssmf where ssmf.food_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissionFoods.map(f => f.id))],
      );

      const submissionMissingFoods = await sqliteQuery<SyncSystemSurveySubmissionMissingFoodResponse>(
        `select ssmf.* from system_survey_submission_missing_foods ssmf where ssmf.meal_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissionMeals.map(m => m.id))],
      );

      const submissionNutrients = await sqliteQuery<SyncSystemSurveySubmissionNutrientResponse>(
        `select ssmf.* from system_survey_submission_nutrients ssmf where ssmf.food_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissionFoods.map(m => m.id))],
      );

      const nutrientTypes = await sqliteQuery<SyncSystemNutrientTypeResponse>(
        `select ssmf.* from system_nutrient_types ssmf where ssmf.id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissionNutrients.map(m => m.nutrientTypeId))],
      );

      const submissionPortionSizes = await sqliteQuery<SyncSystemSurveySubmissionPortionSizeFieldResponse>(
        `select ssmf.* from system_survey_submission_portion_size_fields ssmf where ssmf.food_id in (SELECT value FROM json_each(?))`,
        [JSON.stringify(submissionFoods.map(m => m.id))],
      );

      const submissionEntries = submissions.map(s => ({
        createdAt: _survey.createdAt,
        endTime: s.endTime,
        id: s.id,
        log: s.log,
        recallDate: s.recallDate as any,
        sessionId: s.sessionId,
        startTime: s.startTime,
        submissionTime: s.submissionTime,
        surveyId: s.surveyId,
        updatedAt: s.updatedAt,
        userAgent: s.userAgent,
        userId: s.userId,
        deletedAt: s.deletedAt,
        version: s.version,
        customFields: submissionCustomFields.filter(f => f.surveySubmissionId === s.id),
        user: {
          ...users.find(u => u.id === s.userId),
          aliases: userSurveyAliases.filter(usa => usa.userId === s.userId && usa.surveyId === _survey.id),
        },
        meals: submissionMeals.filter(m => m.surveySubmissionId === s.id).map(meal => ({
          ...meal,
          submission: { ...s, recallDate: s.recallDate?.toISOString() },
          customFields: submissionMealCustomFields.filter(cf => cf.mealId === meal.id),
          foods: submissionFoods.filter(f => f.mealId === meal.id).map(f => ({
            ...f,
            meal,
            customFields: submissionFoodCustomFields.filter(cf => cf.foodId === f.id),
            nutrients: submissionNutrients.filter(n => n.foodId === f.id).map(n => ({
              ...n,
              nutrientType: nutrientTypes.find(nt => nt.id === n.nutrientTypeId),
            })),
            portionSizes: submissionPortionSizes.filter(ps => ps.foodId === f.id),
          })),
          missingFoods: submissionMissingFoods.filter(mf => mf.mealId === meal.id),
        })),
      } as SurveySubmissionEntry));

      return submissionEntries;
    }

    return [] as SurveySubmissionEntry[];
  },
};
