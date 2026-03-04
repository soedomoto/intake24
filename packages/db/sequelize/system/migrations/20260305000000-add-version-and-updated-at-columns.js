module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Tables that need version and updated_at columns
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

    // Tables that already have updated_at (need only version)
    const tablesWithUpdatedAt = [
      'surveys',
      'locales',
      'tasks',
      'user_password_resets',
      'mfa_devices',
      'role_user',
      'user_survey_ratings',
      'users',
      'personal_access_tokens',
      'language_translations',
      'permissions',
      'gen_user_counters',
      'roles',
      'permission_role',
      'client_error_reports',
      'feedback_schemes',
      'user_subscriptions',
      'languages',
      'mfa_authenticators',
      'user_survey_aliases',
      'survey_submissions',
      'jobs',
      'survey_schemes',
      'user_securables',
      'user_survey_sessions',
      'refresh_tokens',
      'survey_scheme_prompts',
      'permission_user',
    ];

    // Add version column to tables that don't have it
    const tablesNeedingVersion = allTables.filter(t => !tablesWithUpdatedAt.includes(t) || true);
    for (const table of tablesNeedingVersion) {
      try {
        // Check if column already exists
        const columns = await queryInterface.describeTable(table);
        if (!columns.version) {
          // Add column as nullable first
          await queryInterface.addColumn(table, 'version', {
            type: Sequelize.UUID,
            allowNull: true,
          });

          // Update existing rows with a default UUID value using SQL function
          await queryInterface.sequelize.query(
            `UPDATE "${table}" SET "version" = gen_random_uuid() WHERE "version" IS NULL`,
          );

          // Now make it not null
          await queryInterface.changeColumn(table, 'version', {
            type: Sequelize.UUID,
            allowNull: false,
          });
        }
      }
      catch (error) {
        console.log(`Skipped version column for ${table}: ${error.message}`);
      }
    }

    // Add updated_at column to tables that don't have it
    const tablesNeedingUpdatedAt = allTables.filter(t => !tablesWithUpdatedAt.includes(t));
    for (const table of tablesNeedingUpdatedAt) {
      try {
        // Check if column already exists
        const columns = await queryInterface.describeTable(table);
        if (!columns.updated_at) {
          // Add column as nullable first
          await queryInterface.addColumn(table, 'updated_at', {
            type: Sequelize.DATE,
            allowNull: true,
          });

          // Update existing rows with current timestamp
          await queryInterface.sequelize.query(
            `UPDATE "${table}" SET "updated_at" = NOW() WHERE "updated_at" IS NULL`,
          );

          // Now make it not null
          await queryInterface.changeColumn(table, 'updated_at', {
            type: Sequelize.DATE,
            allowNull: false,
          });
        }
      }
      catch (error) {
        console.log(`Skipped updated_at column for ${table}: ${error.message}`);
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

    // Tables that already have version
    const tablesWithVersion = [];
    const tablesRemovedVersion = allTables.filter(t => !tablesWithVersion.includes(t));

    for (const table of tablesRemovedVersion) {
      try {
        const columns = await queryInterface.describeTable(table);
        if (columns.version) {
          await queryInterface.removeColumn(table, 'version');
        }
      }
      catch (error) {
        console.log(`Skipped removing version column for ${table}: ${error.message}`);
      }
    }

    // Tables that already have updated_at
    const tablesWithUpdatedAt = [
      'surveys',
      'locales',
      'tasks',
      'user_password_resets',
      'mfa_devices',
      'role_user',
      'user_survey_ratings',
      'users',
      'personal_access_tokens',
      'language_translations',
      'permissions',
      'gen_user_counters',
      'roles',
      'permission_role',
      'client_error_reports',
      'feedback_schemes',
      'user_subscriptions',
      'languages',
      'mfa_authenticators',
      'user_survey_aliases',
      'survey_submissions',
      'jobs',
      'survey_schemes',
      'user_securables',
      'user_survey_sessions',
      'refresh_tokens',
      'survey_scheme_prompts',
      'permission_user',
    ];
    const tablesRemovedUpdatedAt = allTables.filter(t => !tablesWithUpdatedAt.includes(t));

    for (const table of tablesRemovedUpdatedAt) {
      try {
        const columns = await queryInterface.describeTable(table);
        if (columns.updated_at) {
          await queryInterface.removeColumn(table, 'updated_at');
        }
      }
      catch (error) {
        console.log(`Skipped removing updated_at column for ${table}: ${error.message}`);
      }
    }
  },
};
