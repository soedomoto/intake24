import type { DBSchema } from 'idb';
import { openDB } from 'idb';
import type { PublicSurveyEntry, SurveyEntryResponse, SurveySubmissionEntry, SyncAsServedImageResponse, SyncAsServedSetResponse, SyncCategoryCategoryResponse, SyncCategoryLocalResponse, SyncCategoryPortionSizeMethodResponse, SyncCategoryResponse, SyncFoodCategoryResponse, SyncFoodGroupResponse, SyncFoodLocaleResponse, SyncFoodLocalResponse, SyncFoodNutrientResponse, SyncFoodPortionSizeMethodResponse, SyncFoodResponse, SyncNutrientTableRecordNutrientResponse, SyncNutrientTableRecordResponse, SyncNutrientTableResponse, SyncProcessedImageResponse } from '@intake24/common/types/http';

const DB_NAME = 'intake-db';
const DB_VERSION = 13;

export interface IntakeDB extends DBSchema {
  // Firebase last data
  syncData: {
    key: string;
    value: any;
  };
  food: {
    key: string;
    value: SyncFoodResponse;
    indexes: {
      code_idx: string;
    };
  };
  category: {
    key: string;
    value: SyncCategoryResponse;
  };
  category_category: {
    key: string;
    value: SyncCategoryCategoryResponse;
    indexes: {
      subcategory_code_idx: string;
      category_code_idx: string;
    };
  };
  category_portion_size_method: {
    key: string;
    value: SyncCategoryPortionSizeMethodResponse;
    indexes: {
      category_local_id_idx: string;
    };
  };
  category_local: {
    key: string;
    value: SyncCategoryLocalResponse;
    indexes: {
      category_code_idx: string;
      locale_id_category_code_idx: [string, string];
    };
  };
  food_local: {
    key: string;
    value: SyncFoodLocalResponse;
    indexes: {
      food_code_locale_id_idx: [string, string];
    };
  };
  food_group: {
    key: string;
    value: SyncFoodGroupResponse;
  };
  food_category: {
    key: string;
    value: SyncFoodCategoryResponse;
    indexes: {
      food_code_idx: string;
    };
  };
  food_locale: {
    key: string;
    value: SyncFoodLocaleResponse;
    indexes: {
      id_idx: string;
    };
  };
  food_portion_size_method: {
    key: string;
    value: SyncFoodPortionSizeMethodResponse;
    indexes: {
      food_local_id_idx: string;
    };
  };
  food_nutrient: {
    key: string;
    value: SyncFoodNutrientResponse;
    indexes: {
      food_local_id_idx: string;
    };
  };
  nutrient_table: {
    key: string;
    value: SyncNutrientTableResponse;
  };
  nutrient_table_record: {
    key: string;
    value: SyncNutrientTableRecordResponse;
    indexes: {
      id_idx: string;
    };
  };
  nutrient_table_record_nutrient: {
    key: string;
    value: SyncNutrientTableRecordNutrientResponse;
    indexes: {
      nutrient_table_record_id_idx: string;
    };
  };
  as_served_set: {
    key: string;
    value: SyncAsServedSetResponse;
    indexes: {
      id_idx: string;
      selection_image_id_idx: string;
    };
  };
  as_served_image: {
    key: string;
    value: SyncAsServedImageResponse;
    indexes: {
      id_idx: string;
      as_served_set_id_idx: string;
      image_id_idx: string;
      thumbnail_image_id_idx: string;
    };
  };
  processed_image: {
    key: string;
    value: SyncProcessedImageResponse;
    indexes: {
      id_idx: string;
    };
  };
  surveyPublicInfo: {
    key: string;
    value: PublicSurveyEntry;
  };
  surveyInfo: {
    key: string;
    value: SurveyEntryResponse;
  };
  submission: {
    key: string;
    value: SurveySubmissionEntry;
  };
};

const intakeDB = openDB<IntakeDB>(DB_NAME, DB_VERSION, {
  upgrade(db, _old, _new, transaction) {
    // SYNC DATA STORE ==============================

    if (!db.objectStoreNames.contains('syncData')) {
      db.createObjectStore('syncData', { keyPath: 'key', autoIncrement: false });
    }

    // FOOD DATA STORES ==============================

    let food;
    if (!db.objectStoreNames.contains('food')) {
      food = db.createObjectStore('food', { keyPath: 'key', autoIncrement: false });
    }
    else {
      food = transaction.objectStore('food');
    }

    if (food && !food.indexNames.contains('code_idx')) {
      food?.createIndex?.('code_idx', 'code', { unique: true });
    }

    // CATEGORY DATA STORES ==============================

    if (!db.objectStoreNames.contains('category')) {
      db.createObjectStore('category', { keyPath: 'key', autoIncrement: false });
    }

    // CATEGORY CATEGORY DATA STORES ==============================

    let categoryCategory;
    if (!db.objectStoreNames.contains('category_category')) {
      categoryCategory = db.createObjectStore('category_category', { keyPath: 'key', autoIncrement: false });
    }
    else {
      categoryCategory = transaction.objectStore('category_category');
    }

    if (categoryCategory && !categoryCategory.indexNames.contains('subcategory_code_idx')) {
      categoryCategory?.createIndex?.('subcategory_code_idx', 'subcategoryCode', { unique: false });
    }

    if (categoryCategory && !categoryCategory.indexNames.contains('category_code_idx')) {
      categoryCategory?.createIndex?.('category_code_idx', 'categoryCode', { unique: false });
    }

    // CATEGORY LOCAL DATA STORES ==============================

    let categoryLocal;
    if (!db.objectStoreNames.contains('category_local')) {
      categoryLocal = db.createObjectStore('category_local', { keyPath: 'key', autoIncrement: false });
    }
    else {
      categoryLocal = transaction.objectStore('category_local');
    }

    if (categoryLocal && !categoryLocal.indexNames.contains('category_code_idx')) {
      categoryLocal?.createIndex?.('category_code_idx', 'categoryCode', { unique: false });
    }

    if (categoryLocal && !categoryLocal.indexNames.contains('locale_id_category_code_idx')) {
      categoryLocal?.createIndex?.('locale_id_category_code_idx', ['localeId', 'categoryCode'], { unique: false });
    }

    // CATEGORY PORTION SIZE METHOD DATA STORES ==============================

    let categoryPortionSizeMethod;
    if (!db.objectStoreNames.contains('category_portion_size_method')) {
      categoryPortionSizeMethod = db.createObjectStore('category_portion_size_method', { keyPath: 'key', autoIncrement: false });
    }
    else {
      categoryPortionSizeMethod = transaction.objectStore('category_portion_size_method');
    }

    if (categoryPortionSizeMethod && !categoryPortionSizeMethod.indexNames.contains('category_local_id_idx')) {
      categoryPortionSizeMethod?.createIndex?.('category_local_id_idx', 'categoryLocalId', { unique: false });
    }

    // FOOD LOCAL DATA STORES ==============================

    let foodLocal;
    if (!db.objectStoreNames.contains('food_local')) {
      foodLocal = db.createObjectStore('food_local', { keyPath: 'key', autoIncrement: false });
    }
    else {
      foodLocal = transaction.objectStore('food_local');
    }

    if (foodLocal && !foodLocal.indexNames.contains('food_code_locale_id_idx')) {
      foodLocal?.createIndex?.('food_code_locale_id_idx', ['foodCode', 'localeId'], { unique: true });
    }

    // FOOD GROUP DATA STORES ==============================

    if (!db.objectStoreNames.contains('food_group')) {
      db.createObjectStore('food_group', { keyPath: 'key', autoIncrement: false });
    }

    // FOOD CATEGORY DATA STORES ==============================

    let foodCategory;
    if (!db.objectStoreNames.contains('food_category')) {
      foodCategory = db.createObjectStore('food_category', { keyPath: 'key', autoIncrement: false });
    }
    else {
      foodCategory = transaction.objectStore('food_category');
    }

    if (foodCategory && !foodCategory.indexNames.contains('food_code_idx')) {
      foodCategory?.createIndex?.('food_code_idx', 'foodCode', { unique: false });
    }

    // FOOD LOCALE DATA STORES ==============================

    let foodLocale;
    if (!db.objectStoreNames.contains('food_locale')) {
      foodLocale = db.createObjectStore('food_locale', { keyPath: 'key', autoIncrement: false });
    }
    else {
      foodLocale = transaction.objectStore('food_locale');
    }

    if (foodLocale && !foodLocale.indexNames.contains('id_idx')) {
      foodLocale?.createIndex?.('id_idx', 'id', { unique: true });
    }

    // FOOD PORTION SIZE METHOD DATA STORES ==============================

    let foodPortionSizeMethod;
    if (!db.objectStoreNames.contains('food_portion_size_method')) {
      foodPortionSizeMethod = db.createObjectStore('food_portion_size_method', { keyPath: 'key', autoIncrement: false });
    }
    else {
      foodPortionSizeMethod = transaction.objectStore('food_portion_size_method');
    }

    if (foodPortionSizeMethod && !foodPortionSizeMethod.indexNames.contains('food_local_id_idx')) {
      foodPortionSizeMethod?.createIndex?.('food_local_id_idx', 'foodLocalId', { unique: false });
    }

    // FOOD NUTRIENT DATA STORES ==============================

    let foodNutrient;
    if (!db.objectStoreNames.contains('food_nutrient')) {
      foodNutrient = db.createObjectStore('food_nutrient', { keyPath: 'key', autoIncrement: false });
    }
    else {
      foodNutrient = transaction.objectStore('food_nutrient');
    }

    if (foodNutrient && !foodNutrient.indexNames.contains('food_local_id_idx')) {
      foodNutrient?.createIndex?.('food_local_id_idx', 'foodLocalId', { unique: false });
    }

    // NUTRIENT TABLE RECORD DATA STORES ==============================

    if (!db.objectStoreNames.contains('food_portion_size_method')) {
      db.createObjectStore('food_portion_size_method', { keyPath: 'key', autoIncrement: false });
    }

    // NUTRIENT TABLE RECORD NUTRIENT DATA STORES ==============================

    if (!db.objectStoreNames.contains('nutrient_table')) {
      db.createObjectStore('nutrient_table', { keyPath: 'key', autoIncrement: false });
    }

    // NUTRIENT TABLE RECORD NUTRIENT DATA STORES ==============================

    let nutrientTableRecord;
    if (!db.objectStoreNames.contains('nutrient_table_record')) {
      nutrientTableRecord = db.createObjectStore('nutrient_table_record', { keyPath: 'key', autoIncrement: false });
    }
    else {
      nutrientTableRecord = transaction.objectStore('nutrient_table_record');
    }

    if (nutrientTableRecord && !nutrientTableRecord.indexNames.contains('id_idx')) {
      nutrientTableRecord?.createIndex?.('id_idx', 'id', { unique: false });
    }

    // NUTRIENT TABLE RECORD NUTRIENT DATA STORES ==============================

    let nutrientTableRecordNutrient;
    if (!db.objectStoreNames.contains('nutrient_table_record_nutrient')) {
      nutrientTableRecordNutrient = db.createObjectStore('nutrient_table_record_nutrient', { keyPath: 'key', autoIncrement: false });
    }
    else {
      nutrientTableRecordNutrient = transaction.objectStore('nutrient_table_record_nutrient');
    }

    if (nutrientTableRecordNutrient && !nutrientTableRecordNutrient.indexNames.contains('nutrient_table_record_id_idx')) {
      nutrientTableRecordNutrient?.createIndex?.('nutrient_table_record_id_idx', 'nutrientTableRecordId', { unique: false });
    }

    // AS SERVED SET DATA STORES ==============================

    let asServedSet;
    if (!db.objectStoreNames.contains('as_served_set')) {
      asServedSet = db.createObjectStore('as_served_set', { keyPath: 'key', autoIncrement: false });
    }
    else {
      asServedSet = transaction.objectStore('as_served_set');
    }

    if (asServedSet && !asServedSet.indexNames.contains('id_idx')) {
      asServedSet?.createIndex?.('id_idx', 'id', { unique: true });
    }

    if (asServedSet && !asServedSet.indexNames.contains('selection_image_id_idx')) {
      asServedSet?.createIndex?.('selection_image_id_idx', 'selectionImageId', { unique: false });
    }

    // AS SERVED IMAGE DATA STORES ==============================

    let asServedImage;
    if (!db.objectStoreNames.contains('as_served_image')) {
      asServedImage = db.createObjectStore('as_served_image', { keyPath: 'key', autoIncrement: false });
    }
    else {
      asServedImage = transaction.objectStore('as_served_image');
    }

    if (asServedImage && !asServedImage.indexNames.contains('id_idx')) {
      asServedImage?.createIndex?.('id_idx', 'id', { unique: true });
    }

    if (asServedImage && !asServedImage.indexNames.contains('as_served_set_id_idx')) {
      asServedImage?.createIndex?.('as_served_set_id_idx', 'asServedSetId', { unique: false });
    }

    if (asServedImage && !asServedImage.indexNames.contains('image_id_idx')) {
      asServedImage?.createIndex?.('image_id_idx', 'imageId', { unique: false });
    }

    if (asServedImage && !asServedImage.indexNames.contains('thumbnail_image_id_idx')) {
      asServedImage?.createIndex?.('thumbnail_image_id_idx', 'thumbnailImageId', { unique: false });
    }

    // PROCESSED IMAGE DATA STORES ==============================

    let processedImage;
    if (!db.objectStoreNames.contains('processed_image')) {
      processedImage = db.createObjectStore('processed_image', { keyPath: 'key', autoIncrement: false });
    }
    else {
      processedImage = transaction.objectStore('processed_image');
    }

    if (processedImage && !processedImage.indexNames.contains('id_idx')) {
      processedImage?.createIndex?.('id_idx', 'id', { unique: true });
    }

    // SURVEY INFO DATA STORES ==============================

    if (!db.objectStoreNames.contains('surveyInfo')) {
      db.createObjectStore('surveyInfo', { keyPath: 'key', autoIncrement: false });
    }

    // NUTRIENT TABLE DATA STORES ==============================

    if (!db.objectStoreNames.contains('surveyPublicInfo')) {
      db.createObjectStore('surveyPublicInfo', { keyPath: 'key', autoIncrement: false });
    }

    // SUBMISSION DATA STORES ==============================

    if (!db.objectStoreNames.contains('submission')) {
      db.createObjectStore('submission', { keyPath: 'key', autoIncrement: false });
    }
  },
});

function getDb() {
  return intakeDB;
}

async function getAll<T>(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image') {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  const tx = db.transaction(store, 'readonly');
  return await tx.objectStore(store).getAll() as T[];
}

async function getAllKeys(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image') {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  const tx = db.transaction(store, 'readonly');
  return await tx.objectStore(store).getAllKeys();
}

async function getAllFromIndex<T>(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image', index: string, key: any) {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  return await db.getAllFromIndex(store, index as never, key) as T[];
}

async function getFromIndex<T>(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image', index: string, key: any) {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  return await db.getFromIndex(store, index as never, key) as T | undefined;
}

async function get<T>(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image', key: any) {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  const tx = db.transaction(store, 'readonly');
  return await tx.objectStore(store).get(key) as T | undefined;
}

async function set(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image', key: any, value: any) {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  const tx = db.transaction(store, 'readwrite');
  return tx.objectStore(store).put({ key, ...value });
}

async function del(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image', key: any) {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  const tx = db.transaction(store, 'readwrite');
  return tx.objectStore(store).delete(key);
}

async function clear(store: 'surveyPublicInfo' | 'surveyInfo' | 'submission' | 'syncData' | 'food' | 'category' | 'category_category' | 'category_portion_size_method' | 'category_local' | 'food_local' | 'food_group' | 'food_locale' | 'food_portion_size_method' | 'food_category' | 'food_nutrient' | 'nutrient_table' | 'nutrient_table_record' | 'nutrient_table_record_nutrient' | 'as_served_set' | 'as_served_image' | 'processed_image') {
  const db = await getDb();
  if (!db)
    throw new Error('IDB not initialized');

  const tx = db.transaction(store, 'readwrite');
  return tx.objectStore(store).clear();
}

export default {
  getDb,
  getAll,
  getAllKeys,
  getAllFromIndex,
  getFromIndex,
  get,
  set,
  del,
  clear,
};
