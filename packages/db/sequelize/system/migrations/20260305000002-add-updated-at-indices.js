module.exports = {
  up: async (queryInterface) => {
    // All tables in the system database
    const allTables = [
      'surveys',
      'popularity_counters',
      'tasks',
      'user_password_resets',
      'mfa_devices',
      'survey_submission_nutrients',
      'role_user',
      'survey_submission_external_sources',
      'personal_access_tokens',
      'user_custom_fields',
      'users',
      'user_survey_ratings',
      'language_translations',
      'survey_submission_food_custom_fields',
      'fixed_food_ranking',
      'mfa_authenticators',
      'survey_submission_portion_size_fields',
      'survey_schemes',
      'permissions',
      'user_securables',
      'survey_submission_meals',
      'survey_submission_missing_foods',
      'pairwise_associations_co_occurrences',
      'nutrient_types',
      'jobs',
      'gen_user_counters',
      'permission_role',
      'user_passwords',
      'survey_submission_fields',
      'user_physical_data',
      'nutrient_units',
      'signin_log',
      'survey_submission_meal_custom_fields',
      'feedback_schemes',
      'user_survey_sessions',
      'user_subscriptions',
      'pairwise_associations_transactions_count',
      'languages',
      'client_error_reports',
      'pairwise_associations_occurrences',
      'roles',
      'user_survey_aliases',
      'survey_submission_custom_fields',
      'locales',
      'permission_user',
      'refresh_tokens',
      'survey_scheme_prompts',
      'survey_submissions',
      'survey_submission_foods',
    ];

    // Add index on updated_at column for all tables
    for (const table of allTables) {
      try {
        const indexName = `idx_${table}_updated_at`;
        await queryInterface.addIndex(table, ['updated_at'], {
          name: indexName,
          unique: false,
        });
        console.log(`Created index: ${indexName}`);
      }
      catch (error) {
        console.log(`Skipped index for ${table}: ${error.message}`);
      }
    }
  },

  down: async (queryInterface) => {
    const allTables = [
      'surveys',
      'popularity_counters',
      'tasks',
      'user_password_resets',
      'mfa_devices',
      'survey_submission_nutrients',
      'role_user',
      'survey_submission_external_sources',
      'personal_access_tokens',
      'user_custom_fields',
      'users',
      'user_survey_ratings',
      'language_translations',
      'survey_submission_food_custom_fields',
      'fixed_food_ranking',
      'mfa_authenticators',
      'survey_submission_portion_size_fields',
      'survey_schemes',
      'permissions',
      'user_securables',
      'survey_submission_meals',
      'survey_submission_missing_foods',
      'pairwise_associations_co_occurrences',
      'nutrient_types',
      'jobs',
      'gen_user_counters',
      'permission_role',
      'user_passwords',
      'survey_submission_fields',
      'user_physical_data',
      'nutrient_units',
      'signin_log',
      'survey_submission_meal_custom_fields',
      'feedback_schemes',
      'user_survey_sessions',
      'user_subscriptions',
      'pairwise_associations_transactions_count',
      'languages',
      'client_error_reports',
      'pairwise_associations_occurrences',
      'roles',
      'user_survey_aliases',
      'survey_submission_custom_fields',
      'locales',
      'permission_user',
      'refresh_tokens',
      'survey_scheme_prompts',
      'survey_submissions',
      'survey_submission_foods',
    ];

    // Remove updated_at indices
    for (const table of allTables) {
      try {
        const indexName = `idx_${table}_updated_at`;
        await queryInterface.removeIndex(table, indexName);
        console.log(`Removed index: ${indexName}`);
      }
      catch (error) {
        console.log(`Skipped removing index for ${table}: ${error.message}`);
      }
    }
  },
};
