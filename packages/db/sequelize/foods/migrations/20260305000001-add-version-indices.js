module.exports = {
  up: async (queryInterface) => {
    // Single column primary key indices: (pk, version)
    const singlePKIndexes = {
      foods: 'code',
      categories: 'code',
      locales: 'id',
      as_served_images: 'id',
      as_served_sets: 'id',
      associated_foods: 'id',
      attribute_defaults: 'id',
      brands: 'id',
      category_attributes: 'id',
      category_locals: 'id',
      category_portion_size_methods: 'id',
      drinkware_scales_v2: 'id',
      drinkware_scales: 'id',
      drinkware_sets: 'id',
      drinkware_volume_samples: 'id',
      food_attributes: 'id',
      food_group_locals: 'id',
      food_groups: 'id',
      food_locals: 'id',
      food_portion_size_methods: 'id',
      food_thumbnail_images: 'id',
      guide_image_objects: 'id',
      guide_images: 'id',
      image_map_objects: 'id',
      image_maps: 'id',
      nutrient_table_csv_mapping_fields: 'id',
      nutrient_table_csv_mapping_nutrients: 'id',
      nutrient_table_record_fields: 'id',
      nutrient_table_record_nutrients: 'id',
      nutrient_table_records: 'id',
      nutrient_tables: 'id',
      nutrient_type_in_kcal: 'id',
      nutrient_types: 'id',
      nutrient_units: 'id',
      physical_activity_levels: 'id',
      processed_images: 'id',
      recipe_foods_steps: 'id',
      recipe_foods: 'id',
      source_images: 'id',
      split_lists: 'id',
      split_words: 'id',
      standard_units: 'id',
      synonym_sets: 'id',
      nutrient_table_csv_mapping: 'nutrient_table_id',
    };

    // Composite primary key indices: (pk1, pk2, version)
    const compositePKIndexes = {
      categories_categories: ['subcategory_code', 'category_code'],
      foods_categories: ['food_code', 'category_code'],
      foods_local_lists: ['food_code', 'locale_id'],
      foods_nutrients: ['food_local_id', 'nutrient_table_record_id'],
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

    // Special handling for source_image_keywords (no explicit primary key, uses auto-increment id)
    try {
      await queryInterface.addIndex('source_image_keywords', ['source_image_id', 'version'], {
        name: 'idx_source_image_keywords_source_image_id_version',
        unique: false,
      });
      console.log('Created index: idx_source_image_keywords_source_image_id_version');
    }
    catch (error) {
      console.log(`Skipped index for source_image_keywords: ${error.message}`);
    }
  },

  down: async (queryInterface) => {
    const singlePKIndexes = {
      foods: 'code',
      categories: 'code',
      locales: 'id',
      as_served_images: 'id',
      as_served_sets: 'id',
      associated_foods: 'id',
      attribute_defaults: 'id',
      brands: 'id',
      category_attributes: 'id',
      category_locals: 'id',
      category_portion_size_methods: 'id',
      drinkware_scales_v2: 'id',
      drinkware_scales: 'id',
      drinkware_sets: 'id',
      drinkware_volume_samples: 'id',
      food_attributes: 'id',
      food_group_locals: 'id',
      food_groups: 'id',
      food_locals: 'id',
      food_portion_size_methods: 'id',
      food_thumbnail_images: 'id',
      guide_image_objects: 'id',
      guide_images: 'id',
      image_map_objects: 'id',
      image_maps: 'id',
      nutrient_table_csv_mapping_fields: 'id',
      nutrient_table_csv_mapping_nutrients: 'id',
      nutrient_table_record_fields: 'id',
      nutrient_table_record_nutrients: 'id',
      nutrient_table_records: 'id',
      nutrient_tables: 'id',
      nutrient_type_in_kcal: 'id',
      nutrient_types: 'id',
      nutrient_units: 'id',
      physical_activity_levels: 'id',
      processed_images: 'id',
      recipe_foods_steps: 'id',
      recipe_foods: 'id',
      source_images: 'id',
      split_lists: 'id',
      split_words: 'id',
      standard_units: 'id',
      synonym_sets: 'id',
      nutrient_table_csv_mapping: 'nutrient_table_id',
    };

    const compositePKIndexes = {
      categories_categories: ['subcategory_code', 'category_code'],
      foods_categories: ['food_code', 'category_code'],
      foods_local_lists: ['food_code', 'locale_id'],
      foods_nutrients: ['food_local_id', 'nutrient_table_record_id'],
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

    // Remove special index for source_image_keywords
    try {
      await queryInterface.removeIndex('source_image_keywords', 'idx_source_image_keywords_source_image_id_version');
      console.log('Removed index: idx_source_image_keywords_source_image_id_version');
    }
    catch (error) {
      console.log(`Skipped removing index for source_image_keywords: ${error.message}`);
    }
  },
};
