'use strict';

const { DataTypes } = require('sequelize');
const { literal } = require('sequelize');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const tables = [
      'client_error_reports',
      'feedback_schemes',
      'fixed_food_rankings',
      'gen_user_counters',
      'jobs',
      'languages',
      'language_translations',
      'locales',
      'mfa_authenticators',
      'mfa_devices',
      'nutrient_types',
      'nutrient_units',
      'pairwise_associations_co_occurrences',
      'pairwise_associations_occurrences_transactions_count',
      'pairwise_associations_transactions',
      'permissions',
      'permission_roles',
      'permission_users',
      'personal_access_tokens',
      'popularity_counters',
      'refresh_tokens',
      'roles',
      'role_users',
      'signin_logs',
      'surveys',
      'survey_schemes',
      'survey_scheme_prompts',
      'survey_submissions',
      'survey_submission_custom_fields',
      'survey_submission_external_sources',
      'survey_submission_fields',
      'survey_submission_food_custom_fields',
      'survey_submission_foods',
      'survey_submission_meal_custom_fields',
      'survey_submission_meals',
      'survey_submission_missing_foods',
      'survey_submission_nutrients',
      'survey_submission_portion_size_fields',
      'tasks',
      'users',
      'user_custom_fields',
      'user_passwords',
      'user_password_resets',
      'user_physical_data',
      'user_securables',
      'user_subscriptions',
      'user_survey_aliases',
      'user_survey_ratings',
      'user_survey_sessions',
    ];

    for (const table of tables) {
      try {
        await queryInterface.changeColumn(table, 'version', {
          type: DataTypes.UUID,
          allowNull: true,
          defaultValue: literal('gen_random_uuid()'),
        });
      }
      catch (error) {
        // Skip if table doesn't exist
        if (!error.message.includes('does not exist')) {
          throw error;
        }
      }
    }
  },

  async down(queryInterface) {
    const tables = [
      'client_error_reports',
      'feedback_schemes',
      'fixed_food_rankings',
      'gen_user_counters',
      'jobs',
      'languages',
      'language_translations',
      'locales',
      'mfa_authenticators',
      'mfa_devices',
      'nutrient_types',
      'nutrient_units',
      'pairwise_associations_co_occurrences',
      'pairwise_associations_occurrences_transactions_count',
      'pairwise_associations_transactions',
      'permissions',
      'permission_roles',
      'permission_users',
      'personal_access_tokens',
      'popularity_counters',
      'refresh_tokens',
      'roles',
      'role_users',
      'signin_logs',
      'surveys',
      'survey_schemes',
      'survey_scheme_prompts',
      'survey_submissions',
      'survey_submission_custom_fields',
      'survey_submission_external_sources',
      'survey_submission_fields',
      'survey_submission_food_custom_fields',
      'survey_submission_foods',
      'survey_submission_meal_custom_fields',
      'survey_submission_meals',
      'survey_submission_missing_foods',
      'survey_submission_nutrients',
      'survey_submission_portion_size_fields',
      'tasks',
      'users',
      'user_custom_fields',
      'user_passwords',
      'user_password_resets',
      'user_physical_data',
      'user_securables',
      'user_subscriptions',
      'user_survey_aliases',
      'user_survey_ratings',
      'user_survey_sessions',
    ];

    for (const table of tables) {
      try {
        await queryInterface.changeColumn(table, 'version', {
          type: DataTypes.UUID,
          allowNull: false,
          defaultValue: literal('gen_random_uuid()'),
        });
      }
      catch (error) {
        // Skip if table doesn't exist
        if (!error.message.includes('does not exist')) {
          throw error;
        }
      }
    }
  },
};
