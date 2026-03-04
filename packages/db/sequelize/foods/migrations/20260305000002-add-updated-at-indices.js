module.exports = {
  up: async (queryInterface) => {
    // All tables in the foods database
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
