module.exports = {
  up: async (queryInterface) => {
    // Single column primary key indices: (pk, version)
    const singlePKIndexes = {
      surveys: 'id',
      popularity_counters: 'foodCode',
      tasks: 'id',
      user_password_resets: 'id',
      mfa_devices: 'id',
      survey_submission_nutrients: 'id',
      survey_submission_external_sources: 'id',
      personal_access_tokens: 'id',
      user_custom_fields: 'id',
      users: 'id',
      user_survey_ratings: 'id',
      language_translations: 'id',
      survey_submission_food_custom_fields: 'id',
      fixed_food_ranking: 'foodCode',
      mfa_authenticators: 'id',
      survey_submission_portion_size_fields: 'id',
      survey_schemes: 'id',
      permissions: 'id',
      survey_submission_meals: 'id',
      survey_submission_missing_foods: 'id',
      pairwise_associations_co_occurrences: 'id',
      nutrient_types: 'id',
      jobs: 'id',
      gen_user_counters: 'id',
      user_passwords: 'id',
      survey_submission_fields: 'id',
      user_physical_data: 'id',
      nutrient_units: 'id',
      signin_log: 'id',
      survey_submission_meal_custom_fields: 'id',
      feedback_schemes: 'id',
      user_survey_sessions: 'id',
      user_subscriptions: 'id',
      pairwise_associations_transactions_count: 'id',
      languages: 'id',
      client_error_reports: 'id',
      pairwise_associations_occurrences: 'id',
      roles: 'id',
      user_survey_aliases: 'id',
      survey_submission_custom_fields: 'id',
      locales: 'id',
      refresh_tokens: 'id',
      survey_scheme_prompts: 'id',
      survey_submissions: 'id',
      survey_submission_foods: 'id',
    };

    // Composite primary key indices: (pk1, pk2, ..., version)
    const compositePKIndexes = {
      role_user: ['roleId', 'userId'],
      permission_role: ['permissionId', 'roleId'],
      permission_user: ['permissionId', 'userId'],
      user_securables: ['userId', 'securableId', 'securableType', 'action'],
    };

    // Create indices for single column primary keys
    for (const [table, pkColumn] of Object.entries(singlePKIndexes)) {
      try {
        const indexName = `idx_${table}_${pkColumn}_version`;
        await queryInterface.addIndex(table, [pkColumn, 'version'], {
          name: indexName,
          unique: false,
        });
        console.log(`Created index: ${indexName}`);
      }
      catch (error) {
        console.log(`Skipped index for ${table}: ${error.message}`);
      }
    }

    // Create indices for composite primary keys
    for (const [table, pkColumns] of Object.entries(compositePKIndexes)) {
      try {
        const indexName = `idx_${table}_${pkColumns.join('_')}_version`;
        await queryInterface.addIndex(table, [...pkColumns, 'version'], {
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
    const singlePKIndexes = {
      surveys: 'id',
      popularity_counters: 'foodCode',
      tasks: 'id',
      user_password_resets: 'id',
      mfa_devices: 'id',
      survey_submission_nutrients: 'id',
      survey_submission_external_sources: 'id',
      personal_access_tokens: 'id',
      user_custom_fields: 'id',
      users: 'id',
      user_survey_ratings: 'id',
      language_translations: 'id',
      survey_submission_food_custom_fields: 'id',
      fixed_food_ranking: 'foodCode',
      mfa_authenticators: 'id',
      survey_submission_portion_size_fields: 'id',
      survey_schemes: 'id',
      permissions: 'id',
      survey_submission_meals: 'id',
      survey_submission_missing_foods: 'id',
      pairwise_associations_co_occurrences: 'id',
      nutrient_types: 'id',
      jobs: 'id',
      gen_user_counters: 'id',
      user_passwords: 'id',
      survey_submission_fields: 'id',
      user_physical_data: 'id',
      nutrient_units: 'id',
      signin_log: 'id',
      survey_submission_meal_custom_fields: 'id',
      feedback_schemes: 'id',
      user_survey_sessions: 'id',
      user_subscriptions: 'id',
      pairwise_associations_transactions_count: 'id',
      languages: 'id',
      client_error_reports: 'id',
      pairwise_associations_occurrences: 'id',
      roles: 'id',
      user_survey_aliases: 'id',
      survey_submission_custom_fields: 'id',
      locales: 'id',
      refresh_tokens: 'id',
      survey_scheme_prompts: 'id',
      survey_submissions: 'id',
      survey_submission_foods: 'id',
    };

    const compositePKIndexes = {
      role_user: ['roleId', 'userId'],
      permission_role: ['permissionId', 'roleId'],
      permission_user: ['permissionId', 'userId'],
      user_securables: ['userId', 'securableId', 'securableType', 'action'],
    };

    // Remove single column primary key indices
    for (const [table, pkColumn] of Object.entries(singlePKIndexes)) {
      try {
        const indexName = `idx_${table}_${pkColumn}_version`;
        await queryInterface.removeIndex(table, indexName);
        console.log(`Removed index: ${indexName}`);
      }
      catch (error) {
        console.log(`Skipped removing index for ${table}: ${error.message}`);
      }
    }

    // Remove composite primary key indices
    for (const [table, pkColumns] of Object.entries(compositePKIndexes)) {
      try {
        const indexName = `idx_${table}_${pkColumns.join('_')}_version`;
        await queryInterface.removeIndex(table, indexName);
        console.log(`Removed index: ${indexName}`);
      }
      catch (error) {
        console.log(`Skipped removing index for ${table}: ${error.message}`);
      }
    }
  },
};
