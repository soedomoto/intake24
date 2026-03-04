module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Tables that need version and updated_at columns
    const allTables = [
      'as_served_images',
      'as_served_sets',
      'associated_foods',
      'attribute_defaults',
      'brands',
      'category_attributes',
      'categories_categories',
      'category_locals',
      'category_portion_size_methods',
      'categories',
      'drinkware_scales_v2',
      'drinkware_scales',
      'drinkware_sets',
      'drinkware_volume_samples',
      'food_attributes',
      'foods_categories',
      'food_group_locals',
      'food_groups',
      'foods_local_lists',
      'food_locals',
      'foods_nutrients',
      'food_portion_size_methods',
      'food_thumbnail_images',
      'foods',
      'guide_image_objects',
      'guide_images',
      'image_map_objects',
      'image_maps',
      'locales',
      'nutrient_table_csv_mapping_fields',
      'nutrient_table_csv_mapping_nutrients',
      'nutrient_table_csv_mapping',
      'nutrient_table_record_fields',
      'nutrient_table_record_nutrients',
      'nutrient_table_records',
      'nutrient_tables',
      'nutrient_type_in_kcal',
      'nutrient_types',
      'nutrient_units',
      'physical_activity_levels',
      'processed_images',
      'recipe_foods_steps',
      'recipe_foods',
      'source_image_keywords',
      'source_images',
      'split_lists',
      'split_words',
      'standard_units',
      'synonym_sets',
    ];

    // Tables that already have updated_at (need only version)
    const tablesWithUpdatedAt = ['recipe_foods', 'recipe_foods_steps', 'standard_units'];

    // Tables that already have version (need only updated_at)
    const tablesWithVersion = ['foods', 'food_locals', 'categories', 'category_locals'];

    // Add version column to tables that don't have it
    const tablesNeedingVersion = allTables.filter(t => !tablesWithVersion.includes(t));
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
      'as_served_images',
      'as_served_sets',
      'associated_foods',
      'attribute_defaults',
      'brands',
      'category_attributes',
      'categories_categories',
      'category_locals',
      'category_portion_size_methods',
      'categories',
      'drinkware_scales_v2',
      'drinkware_scales',
      'drinkware_sets',
      'drinkware_volume_samples',
      'food_attributes',
      'foods_categories',
      'food_group_locals',
      'food_groups',
      'foods_local_lists',
      'food_locals',
      'foods_nutrients',
      'food_portion_size_methods',
      'food_thumbnail_images',
      'foods',
      'guide_image_objects',
      'guide_images',
      'image_map_objects',
      'image_maps',
      'locales',
      'nutrient_table_csv_mapping_fields',
      'nutrient_table_csv_mapping_nutrients',
      'nutrient_table_csv_mapping',
      'nutrient_table_record_fields',
      'nutrient_table_record_nutrients',
      'nutrient_table_records',
      'nutrient_tables',
      'nutrient_type_in_kcal',
      'nutrient_types',
      'nutrient_units',
      'physical_activity_levels',
      'processed_images',
      'recipe_foods_steps',
      'recipe_foods',
      'source_image_keywords',
      'source_images',
      'split_lists',
      'split_words',
      'standard_units',
      'synonym_sets',
    ];

    // Tables that already have version
    const tablesWithVersion = ['foods', 'food_locals', 'categories', 'category_locals'];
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
    const tablesWithUpdatedAt = ['recipe_foods', 'recipe_foods_steps', 'standard_units'];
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
