import type {
  PortionSizeMethodId,
  PortionSizeParameters,
} from '@intake24/common/surveys/portion-size';
import type { RecipeFood } from '@intake24/common/types';
import type {
  FoodSearchResponse,
  SyncFoodAsServedSetResponse,
  SyncFoodAssociatedFoodResponse,
  SyncFoodAttributeDefaultsResponse,
  SyncFoodBrandResponse,
  SyncFoodCategoryAttributeResponse,
  SyncFoodCategoryPortionSizeMethodResponse,
  SyncFoodDrinkwareSetResponse,
  SyncFoodFoodAttributeResponse,
  SyncFoodFoodCategoryResponse,
  SyncFoodFoodLocalResponse,
  SyncFoodFoodPortionSizeMethodResponse,
  SyncFoodFoodResponse,
  SyncFoodGuideImageResponse,
  SyncFoodImageMapResponse,
  SyncFoodLocaleResponse,
  SyncFoodProcessedImageResponse,
  UserFoodData,
} from '@intake24/common/types/http';
import { searchFood, sqliteQuery } from './sw.service';
import { tsRestClient } from './ts-rest.service';

export type SearchOptions = {
  recipe?: boolean;
  hidden?: boolean;
  category?: string;
};

interface InheritableAttributes {
  reasonableAmount: number;
  readyMealOption: boolean;
  sameAsBeforeOption: boolean;
  useInRecipes: number;
}

interface InheritableAttributesTemp {
  reasonableAmount: number | null;
  readyMealOption: boolean | null;
  sameAsBeforeOption: boolean | null;
  useInRecipes: number | null;
}

interface PortionSizeMethodBase {
  description: string;
  useForRecipes: boolean;
  conversionFactor: number;
  orderBy: string;
}

interface AsServedPsm extends PortionSizeMethodBase {
  method: 'as-served';
  parameters: PortionSizeParameters['as-served'];
}

interface CerealPsm extends PortionSizeMethodBase {
  method: 'cereal';
  parameters: PortionSizeParameters['cereal'];
}

interface DirectWeightPsm extends PortionSizeMethodBase {
  method: 'direct-weight';
  parameters: PortionSizeParameters['direct-weight'];
}

interface DrinkScalePsm extends PortionSizeMethodBase {
  method: 'drink-scale';
  parameters: PortionSizeParameters['drink-scale'];
}

interface GuideImagePsm extends PortionSizeMethodBase {
  method: 'guide-image';
  parameters: PortionSizeParameters['guide-image'];
}

interface MilkInHotDrinkPsm extends PortionSizeMethodBase {
  method: 'milk-in-a-hot-drink';
  parameters: PortionSizeParameters['milk-in-a-hot-drink'];
}
interface MilkOnCerealPsm extends PortionSizeMethodBase {
  method: 'milk-on-cereal';
  parameters: PortionSizeParameters['milk-on-cereal'];
}

interface ParentFoodPsm extends PortionSizeMethodBase {
  method: 'parent-food-portion';
  parameters: PortionSizeParameters['parent-food-portion'];
}

interface PizzaPsm extends PortionSizeMethodBase {
  method: 'pizza';
  parameters: PortionSizeParameters['pizza'];
}

interface PizzaV2Psm extends PortionSizeMethodBase {
  method: 'pizza-v2';
  parameters: PortionSizeParameters['pizza-v2'];
}

interface RecipeBuilderPsm extends PortionSizeMethodBase {
  method: 'recipe-builder';
  parameters: PortionSizeParameters['recipe-builder'];
}

interface StandardPortionPsm extends PortionSizeMethodBase {
  method: 'standard-portion';
  parameters: PortionSizeParameters['standard-portion'];
}

interface UnknownPortionPsm extends PortionSizeMethodBase {
  method: 'unknown';
  parameters: PortionSizeParameters['unknown'];
}

type PortionSizeMethod =
  | AsServedPsm
  | CerealPsm
  | DirectWeightPsm
  | DrinkScalePsm
  | GuideImagePsm
  | MilkInHotDrinkPsm
  | MilkOnCerealPsm
  | ParentFoodPsm
  | PizzaPsm
  | PizzaV2Psm
  | RecipeBuilderPsm
  | StandardPortionPsm
  | UnknownPortionPsm;

export default {
  search: async (
    surveySlug: string,
    description: string,
    options: SearchOptions = {},
  ): Promise<FoodSearchResponse> => {
    try {
      const { status, body } = await tsRestClient.surveyRespondent.foodSearch({
        params: { slug: surveySlug },
        query: {
          description,
          recipe: options.recipe ? 'true' : 'false',
          hidden: options.hidden ? 'true' : 'false',
          category: options.category,
        },
      });
      if (status === 200) {
        return body!;
      }
    }
    catch (_err) {
      void _err;
      // When API-call is unsuccessful, fallback to SQLite
      const result = await searchFood?.({ surveySlug, term: description, limit: 500 });

      const searchResult = {
        foods:
          result?.hits?.map(({ document }) => ({ code: document.code, name: document.name })) || [],
        categories: [],
      } as FoodSearchResponse;

      return searchResult;
    }

    throw new Error('Failed to search foods');
  },

  getData: async (localeId: string, foodCode: string): Promise<UserFoodData> => {
    try {
      const { status, body } = await tsRestClient.food.entry({
        params: { localeId, code: foodCode },
      });

      if (status === 200) {
        return body!;
      }
    }
    catch (_err) {
      void _err;
      // When API-call is unsuccessful, fallback to SQLite
      const getAllCategories = async (foodCode: string): Promise<string[]> => {
        const visited = new Set<string | undefined>();
        let queue: { categoryCode?: string }[] = await sqliteQuery<{ categoryCode?: string }>(
          `SELECT "category_code" AS "categoryCode" FROM "food_foods_categories" AS "FoodCategory" WHERE "FoodCategory"."food_code" = 'WRCE';`,
          [foodCode],
        );
        while (queue.length > 0) {
          const newCodes = queue
            .map(row => row.categoryCode)
            .filter(code => !visited.has(code));
          newCodes.forEach(code => visited.add(code));
          queue = await sqliteQuery<{ categoryCode?: string }>(
            `SELECT "category_code" AS "categoryCode" FROM "food_categories_categories" AS "CategoryCategory" WHERE "CategoryCategory"."subcategory_code" IN (${newCodes.map(() => '?').join(', ')});`,
            newCodes,
          );
        }

        return [...visited.values().filter(v => !!v)] as string[];
      };

      const getLocalAssociatedFoodPrompts = async (localeId: string, foodCode: string) => {
        const associatedFoods = await sqliteQuery<SyncFoodAssociatedFoodResponse>(
          `SELECT "associated_food_code" AS "associatedFoodCode", "associated_category_code" AS "associatedCategoryCode", "text", "link_as_main" AS "linkAsMain", "generic_name" AS "genericName", "multiple" FROM "food_associated_foods" AS "AssociatedFood" WHERE "AssociatedFood"."locale_id" = ? AND "AssociatedFood"."food_code" = ? ORDER BY "AssociatedFood"."order_by" ASC;`,
          [localeId, foodCode],
        );

        return associatedFoods.map(row => ({
          foodCode: row.associatedFoodCode ?? undefined,
          categoryCode: row.associatedCategoryCode ?? undefined,
          promptText: row.text,
          linkAsMain: row.linkAsMain,
          genericName: row.genericName,
          multiple: row.multiple,
        }));
      };

      const resolveAssociatedFoodPrompts = async (localeId: string, foodCode: string) => {
        const localPrompts = await getLocalAssociatedFoodPrompts(localeId, foodCode);

        if (localPrompts.length)
          return localPrompts;

        const [locale] = await sqliteQuery<
          SyncFoodLocaleResponse & { parent: SyncFoodLocaleResponse }
        >(
          `SELECT "Locale"."id", "Locale"."english_name" AS "englishName", "Locale"."local_name" AS "localName", "Locale"."respondent_language_id" AS "respondentLanguageId", "Locale"."admin_language_id" AS "adminLanguageId", "Locale"."country_flag_code" AS "countryFlagCode", "Locale"."prototype_locale_id" AS "prototypeLocaleId", "Locale"."text_direction" AS "textDirection", "Locale"."food_index_enabled" AS "foodIndexEnabled", "Locale"."updated_at" AS "updatedAt", "Locale"."version", "Locale"."food_index_language_backend_id" AS "foodIndexLanguageBackendId", "parent"."id" AS "parent.id", "parent"."english_name" AS "parent.englishName", "parent"."local_name" AS "parent.localName", "parent"."respondent_language_id" AS "parent.respondentLanguageId", "parent"."admin_language_id" AS "parent.adminLanguageId", "parent"."country_flag_code" AS "parent.countryFlagCode", "parent"."prototype_locale_id" AS "parent.prototypeLocaleId", "parent"."text_direction" AS "parent.textDirection", "parent"."food_index_enabled" AS "parent.foodIndexEnabled", "parent"."updated_at" AS "parent.updatedAt", "parent"."version" AS "parent.version", "parent"."food_index_language_backend_id" AS "parent.foodIndexLanguageBackendId" FROM "food_locales" AS "Locale" LEFT OUTER JOIN "food_locales" AS "parent" ON "Locale"."prototype_locale_id" = "parent"."id" WHERE "Locale"."id" = ?;`,
          [localeId],
        );

        if (!locale)
          throw new Error(`Unknown locale ID: ${localeId}`);

        if (locale.parent && locale.respondentLanguageId === locale.parent.respondentLanguageId)
          return resolveAssociatedFoodPrompts(locale.parent.id, foodCode);

        return [];
      };

      const getBrands = async (localeId: string, foodCode: string): Promise<string[]> => {
        const brands = await sqliteQuery<SyncFoodBrandResponse>(
          `SELECT "name" FROM "food_brands" AS "Brand" WHERE "Brand"."locale_id" = ? AND "Brand"."food_code" = ?;`,
          [localeId, foodCode],
        );
        return brands.length ? brands.map(brand => brand.name!) : [];
      };

      async function getParentLocale(localeId: string): Promise<SyncFoodLocaleResponse | null> {
        const [locale] = await sqliteQuery<
          SyncFoodLocaleResponse & { parent: SyncFoodLocaleResponse }
        >(
          `SELECT "Locale"."id", "Locale"."english_name" AS "englishName", "Locale"."local_name" AS "localName", "Locale"."respondent_language_id" AS "respondentLanguageId", "Locale"."admin_language_id" AS "adminLanguageId", "Locale"."country_flag_code" AS "countryFlagCode", "Locale"."prototype_locale_id" AS "prototypeLocaleId", "Locale"."text_direction" AS "textDirection", "Locale"."food_index_enabled" AS "foodIndexEnabled", "Locale"."updated_at" AS "updatedAt", "Locale"."version", "Locale"."food_index_language_backend_id" AS "foodIndexLanguageBackendId", "parent"."id" AS "parent.id", "parent"."english_name" AS "parent.englishName", "parent"."local_name" AS "parent.localName", "parent"."respondent_language_id" AS "parent.respondentLanguageId", "parent"."admin_language_id" AS "parent.adminLanguageId", "parent"."country_flag_code" AS "parent.countryFlagCode", "parent"."prototype_locale_id" AS "parent.prototypeLocaleId", "parent"."text_direction" AS "parent.textDirection", "parent"."food_index_enabled" AS "parent.foodIndexEnabled", "parent"."updated_at" AS "parent.updatedAt", "parent"."version" AS "parent.version", "parent"."food_index_language_backend_id" AS "parent.foodIndexLanguageBackendId" FROM "food_locales" AS "Locale" LEFT OUTER JOIN "food_locales" AS "parent" ON "Locale"."prototype_locale_id" = "parent"."id" WHERE "Locale"."id" = ?;`,
          [localeId],
        );

        if (locale == null)
          throw new Error(`Invalid locale ID: ${localeId}`);

        return locale.parent ?? null;
      }

      const getNutrientKCalPer100G = async (localeId: string, foodCode: string) => {
        const [foodLocal] = await sqliteQuery<SyncFoodFoodLocalResponse>(
          `SELECT "id" FROM "food_food_locals" AS "FoodLocal" WHERE "FoodLocal"."locale_id" = 'en_AU' AND "FoodLocal"."food_code" = ? LIMIT 1;`,
          [foodCode],
        );

        if (!foodLocal) {
          throw new Error(
            `Either locale id '${localeId}' or food code '${foodCode}' is ` +
            'invalid, or local food data is missing',
          );
        }

        const nutrientRecords = await sqliteQuery<{
          id: string;
          nutrients: { id: string; unitsPer100g: number }[];
        }>(
          `SELECT "NutrientTableRecord"."id", "nutrients"."id" AS "nutrients.id", "nutrients"."units_per_100g" AS "nutrients.unitsPer100g"
            FROM "food_nutrient_table_records" AS "NutrientTableRecord"
            LEFT OUTER JOIN "food_nutrient_table_record_nutrients" AS "nutrients" ON "NutrientTableRecord"."id" = "nutrients"."nutrient_table_record_id" AND "nutrients"."nutrient_type_id" = 1
            INNER JOIN "food_foods_nutrients" AS "FoodNutrient" ON "NutrientTableRecord"."id" = "FoodNutrient"."nutrient_table_record_id" AND "FoodNutrient"."food_local_id" = ?;`,
          [foodLocal.id],
        );

        const nutrientRecord = nutrientRecords?.find(
          record => Array.isArray(record.nutrients) && record.nutrients.length > 0,
        );

        const kcalPer100g = nutrientRecord?.nutrients?.[0]?.unitsPer100g ?? 0;
        const nutrientDataAvailable = (nutrientRecord?.nutrients?.length ?? 0) > 0;

        if (!nutrientDataAvailable) {
          const parentLocale = await getParentLocale(localeId);
          if (parentLocale && parentLocale.prototypeLocaleId)
            return getNutrientKCalPer100G(parentLocale.prototypeLocaleId, foodCode);

          return { kcalPer100g: 0, nutrientDataAvailable: false };
        }

        return { kcalPer100g, nutrientDataAvailable: true };
      };

      const getFoodLocal = async (localeId: string, foodCode: string) => {
        const [foodLocal] = await sqliteQuery<SyncFoodFoodLocalResponse>(
          `SELECT "FoodLocal"."id", "FoodLocal"."food_code" AS "foodCode", "FoodLocal"."locale_id" AS "localeId", "FoodLocal"."name", "FoodLocal"."simple_name" AS "simpleName", "FoodLocal"."alt_names" AS "altNames", "FoodLocal"."tags", "FoodLocal"."version", "FoodLocal"."updated_at" AS "updatedAt" FROM "food_food_locals" AS "FoodLocal" WHERE "FoodLocal"."locale_id" = ? AND "FoodLocal"."food_code" = ? LIMIT 1;`,
          [localeId, foodCode],
        );

        const portionSizeMethods = await sqliteQuery<SyncFoodFoodPortionSizeMethodResponse>(
          `SELECT "id", "method", "description", "use_for_recipes" AS "useForRecipes", "conversion_factor" AS "conversionFactor", "order_by" AS "orderBy", "parameters", "food_local_id" AS "foodLocalId" FROM "food_food_portion_size_methods" AS "FoodPortionSizeMethod" WHERE "FoodPortionSizeMethod"."food_local_id" = ? ORDER BY "orderBy" ASC;`,
          [foodLocal?.id],
        );

        return { ...foodLocal, portionSizeMethods };
      };

      async function getFoodParentCategories(foodCode: string): Promise<string[]> {
        const categories = await sqliteQuery<SyncFoodFoodCategoryResponse>(
          `SELECT "category_code" AS "categoryCode" FROM "food_foods_categories" AS "FoodCategory" WHERE "FoodCategory"."food_code" = ? ORDER BY "categoryCode" ASC;`,
          [foodCode],
        );
        return categories.map(row => row.categoryCode!);
      }

      const getCategoryPortionSizeMethods = async (localeId: string, categoryCode: string) => {
        return sqliteQuery<SyncFoodCategoryPortionSizeMethodResponse>(
          `SELECT "method", "description", "use_for_recipes" AS "useForRecipes", "conversion_factor" AS "conversionFactor", "order_by" AS "orderBy", "parameters"
            FROM "food_category_portion_size_methods" AS "CategoryPortionSizeMethod"
            INNER JOIN "food_category_locals" AS "CategoryLocal" ON "CategoryPortionSizeMethod"."category_local_id" = "CategoryLocal"."id" AND "CategoryLocal"."locale_id" = ? AND "CategoryLocal"."category_code" = ?
            ORDER BY "orderBy" ASC;`,
          [localeId, categoryCode],
        );
      };

      async function getCategoryParentCategories(categoryCodes: string[]): Promise<string[]> {
        const categories = await sqliteQuery<SyncFoodFoodCategoryResponse>(
          `SELECT "category_code" AS "categoryCode" FROM "food_categories_categories" AS "CategoryCategory" WHERE "CategoryCategory"."subcategory_code" IN (${categoryCodes.map(() => '?').join(', ')}) ORDER BY "categoryCode" ASC;`,
          categoryCodes,
        );
        return categories.map(row => row.categoryCode!);
      }

      const getNearestLocalCategoryPortionSizeMethods = async (
        localeId: string,
        categoryCodes: string[],
      ): Promise<SyncFoodCategoryPortionSizeMethodResponse[]> => {
        for (let i = 0; i < categoryCodes.length; ++i) {
          const methods = await getCategoryPortionSizeMethods(localeId, categoryCodes[i]);

          if (methods.length)
            return methods;
        }

        const parents = await getCategoryParentCategories(categoryCodes);

        if (parents.length)
          return getNearestLocalCategoryPortionSizeMethods(localeId, parents);

        return [];
      };

      const resolvePortionSizeMethods = async (
        localeId: string,
        foodCode: string,
      ): Promise<
        (SyncFoodCategoryPortionSizeMethodResponse | SyncFoodFoodPortionSizeMethodResponse)[]
      > => {
        const foodLocal = await getFoodLocal(localeId, foodCode);
        if (foodLocal?.portionSizeMethods?.length)
          return foodLocal.portionSizeMethods;

        const parentCategories = await getFoodParentCategories(foodCode);

        if (parentCategories.length) {
          const categoryPortionSizeMethods = await getNearestLocalCategoryPortionSizeMethods(
            localeId,
            parentCategories,
          );
          if (categoryPortionSizeMethods.length)
            return categoryPortionSizeMethods;
        }

        const prototypeLocale = await getParentLocale(localeId);

        return prototypeLocale ? resolvePortionSizeMethods(prototypeLocale.id, foodCode) : [];
      };

      async function getPortionSizeImageUrl(psm: PortionSizeMethod): Promise<string> {
        switch (psm.method) {
          case 'as-served': {
            const [set] = await sqliteQuery<
              SyncFoodAsServedSetResponse & { selectionImage: SyncFoodProcessedImageResponse }
            >(
              `SELECT "AsServedSet"."id", "selectionImage"."id" AS "selectionImage.id", "selectionImage"."path" AS "selectionImage.path" FROM "food_as_served_sets" AS "AsServedSet" LEFT OUTER JOIN "food_processed_images" AS "selectionImage" ON "AsServedSet"."selection_image_id" = "selectionImage"."id" WHERE "AsServedSet"."id" = ?;`,
              [psm.parameters.servingImageSet],
            );

            if (!set)
              throw new Error(`As served set ${psm.parameters.servingImageSet} not found`);

            if (!set.selectionImage) {
              throw new Error(
                `Selection screen image for as served set ${psm.parameters.servingImageSet} is undefined`,
              );
            }

            return set.selectionImage.path || '';
          }

          case 'guide-image': {
            const [guideImage] = await sqliteQuery<
              SyncFoodGuideImageResponse & { selectionImage: SyncFoodProcessedImageResponse }
            >(
              `SELECT "GuideImage"."id", "selectionImage"."id" AS "selectionImage.id", "selectionImage"."path" AS "selectionImage.path" FROM "food_guide_images" AS "GuideImage" LEFT OUTER JOIN "food_processed_images" AS "selectionImage" ON "GuideImage"."selection_image_id" = "selectionImage"."id" WHERE "GuideImage"."id" = ?;`,
              [psm.parameters.guideImageId],
            );

            if (!guideImage)
              throw new Error(`Guide image ${psm.parameters.guideImageId} not found`);

            if (!guideImage.selectionImage) {
              throw new Error(
                `Selection screen image for guide image ${psm.parameters.guideImageId} is undefined`,
              );
            }

            return guideImage.selectionImage.path!;
          }

          case 'drink-scale': {
            const [set] = await sqliteQuery<
              SyncFoodDrinkwareSetResponse & {
                imageMap: SyncFoodImageMapResponse & { baseImage: SyncFoodProcessedImageResponse };
              }
            >(
              `SELECT "DrinkwareSet"."id", "imageMap"."id" AS "imageMap.id", "imageMap"."base_image_id" AS "imageMap.baseImageId", "baseImage"."id" AS "imageMap.baseImage.id", "baseImage"."path" AS "imageMap.baseImage.path" FROM "food_drinkware_sets" AS "DrinkwareSet" LEFT OUTER JOIN "food_image_maps" AS "imageMap" ON "DrinkwareSet"."image_map_id" = "imageMap"."id" LEFT OUTER JOIN "food_processed_images" AS "baseImage" ON "imageMap"."base_image_id" = "baseImage"."id" WHERE "DrinkwareSet"."id" = ?;`,
              [psm.parameters.drinkwareId],
            );

            if (!set)
              throw new Error(`Drinkware set ${psm.parameters.drinkwareId} not found`);

            if (!set.imageMap?.baseImage) {
              throw new Error(
                `Drink scale image map for drinkware set ${psm.parameters.drinkwareId} is undefined`,
              );
            }

            return set.imageMap.baseImage.path!;
          }

          case 'standard-portion':
          case 'milk-in-a-hot-drink':
          case 'parent-food-portion':
          case 'direct-weight':
          case 'recipe-builder':
            return 'portion/standard-portion.jpg';

          case 'pizza':
          case 'pizza-v2':
            return 'portion/pizza.jpg';

          case 'cereal':
          case 'milk-on-cereal':
            return 'portion/cereal.jpg';
          case 'unknown':
            return '';

          default:
            throw new Error(
              `Unexpected portion size method type: ${(psm as PortionSizeMethod).method}`,
            );
        }
      }

      const resolveUserPortionSizeMethods = async (localeId: string, foodCode: string) => {
        const psms = await resolvePortionSizeMethods(localeId, foodCode);

        return Promise.all(
          psms.map(async psm => ({
            ...psm,
            imageUrl: await getPortionSizeImageUrl({
              ...psm,
              parameters: JSON.parse(psm.parameters || '{}'),
            } as PortionSizeMethod),
          })),
        );
      };

      const completeAttributes = (
        attributes: InheritableAttributesTemp,
      ): InheritableAttributes | undefined => {
        if (
          attributes.readyMealOption == null ||
          attributes.reasonableAmount == null ||
          attributes.sameAsBeforeOption == null ||
          attributes.useInRecipes == null
        ) {
          return undefined;
        }

        return {
          readyMealOption: attributes.readyMealOption,
          sameAsBeforeOption: attributes.sameAsBeforeOption,
          reasonableAmount: attributes.reasonableAmount,
          useInRecipes: attributes.useInRecipes,
        };
      };

      const completeAttributesWithDefaults = async (
        attributes: InheritableAttributesTemp,
      ): Promise<InheritableAttributes> => {
        const defaults = await sqliteQuery<SyncFoodAttributeDefaultsResponse>(
          `SELECT "same_as_before_option" AS "sameAsBeforeOption", "ready_meal_option" AS "readyMealOption", "reasonable_amount" AS "reasonableAmount", "use_in_recipes" AS "useInRecipes", "updated_at" AS "updatedAt", "version" FROM "food_attribute_defaults" AS "AttributeDefaults" LIMIT 1;`,
        );

        if (defaults.length) {
          return {
            readyMealOption: attributes.readyMealOption ?? defaults[0].readyMealOption!,
            sameAsBeforeOption: attributes.sameAsBeforeOption ?? defaults[0].sameAsBeforeOption!,
            reasonableAmount: attributes.reasonableAmount ?? defaults[0].reasonableAmount!,
            useInRecipes: attributes.useInRecipes ?? defaults[0].useInRecipes!,
          };
        }

        throw new Error(
          'Cannot resolve default inheritable attributes because the \'attributes_defaults\' table is empty',
        );
      };

      const resolveInheritableAttributesRec = async (
        parentCategories: string[],
        attributes: InheritableAttributesTemp,
      ): Promise<InheritableAttributes> => {
        if (!parentCategories.length)
          return completeAttributesWithDefaults(attributes);

        const parentAttributesRows = await sqliteQuery<SyncFoodCategoryAttributeResponse>(
          `SELECT "CategoryAttribute"."category_code" AS "categoryCode", "CategoryAttribute"."ready_meal_option" AS "readyMealOption", "CategoryAttribute"."reasonable_amount" AS "reasonableAmount", "CategoryAttribute"."same_as_before_option" AS "sameAsBeforeOption", "CategoryAttribute"."use_in_recipes" AS "useInRecipes", "CategoryAttribute"."updated_at" AS "updatedAt", "CategoryAttribute"."version"
            FROM "food_category_attributes" AS "CategoryAttribute"
            WHERE "CategoryAttribute"."category_code" IN (${parentCategories.map(() => '?').join(', ')})
            ORDER BY "categoryCode" ASC;`,
          parentCategories,
        );

        const newAttributes: InheritableAttributesTemp = {
          readyMealOption: attributes.readyMealOption,
          reasonableAmount: attributes.reasonableAmount,
          sameAsBeforeOption: attributes.sameAsBeforeOption,
          useInRecipes: attributes.useInRecipes,
        };

        for (let i = 0; i < parentAttributesRows.length; ++i) {
          newAttributes.readyMealOption =
            attributes.readyMealOption ?? (parentAttributesRows[i].readyMealOption || null);
          newAttributes.reasonableAmount =
            attributes.reasonableAmount ?? (parentAttributesRows[i].reasonableAmount || null);
          newAttributes.sameAsBeforeOption =
            attributes.sameAsBeforeOption ?? (parentAttributesRows[i].sameAsBeforeOption || null);
          newAttributes.useInRecipes =
            attributes.useInRecipes ?? (parentAttributesRows[i].useInRecipes || null);
        }

        const maybeComplete = completeAttributes(newAttributes);

        if (maybeComplete)
          return maybeComplete;

        const nextParents = await getCategoryParentCategories(parentCategories);

        return resolveInheritableAttributesRec(nextParents, newAttributes);
      };

      const resolveInheritableAttributes = async (foodCode: string) => {
        const [foodAttributesRow] = await sqliteQuery<SyncFoodFoodAttributeResponse>(
          `SELECT "id", "food_code" AS "foodCode", "same_as_before_option" AS "sameAsBeforeOption", "ready_meal_option" AS "readyMealOption", "reasonable_amount" AS "reasonableAmount", "use_in_recipes" AS "useInRecipes", "updated_at" AS "updatedAt", "version" FROM "food_food_attributes" AS "FoodAttribute" WHERE "FoodAttribute"."food_code" = ? LIMIT 1;`,
          [foodCode],
        );

        const attributes: InheritableAttributesTemp = {
          readyMealOption: null,
          reasonableAmount: null,
          sameAsBeforeOption: null,
          useInRecipes: null,
        };

        if (foodAttributesRow) {
          attributes.readyMealOption = foodAttributesRow.readyMealOption || null;
          attributes.reasonableAmount = foodAttributesRow.reasonableAmount || null;
          attributes.sameAsBeforeOption = foodAttributesRow.sameAsBeforeOption || null;
          attributes.useInRecipes = foodAttributesRow.useInRecipes || null;
        }

        const maybeComplete = completeAttributes(attributes);

        if (maybeComplete)
          return maybeComplete;

        const parentCategories = await getFoodParentCategories(foodCode);

        return resolveInheritableAttributesRec(parentCategories, attributes);
      };

      const getAllTags = async (categoryCode: string[], foodTags: string[] = []) => {
        const categories = await sqliteQuery<{ tags: string[] }>(
          `SELECT "tags" FROM "food_category_locals" AS "CategoryLocal" WHERE "CategoryLocal"."category_code" IN (${categoryCode.map(() => '?').join(', ')});`,
          categoryCode,
        );
        return [...new Set(categories.reduce((acc, { tags }) => acc.concat(tags), foodTags))];
      };

      const [foodRecord] = await sqliteQuery<SyncFoodFoodResponse>(
        `SELECT "code", "name", "food_group_id" AS "foodGroupId", "version", "updated_at" AS "updatedAt" FROM "food_foods" AS "Food" WHERE "Food"."code" = ?;`,
        [foodCode],
      );
      const [foodLocal] = await sqliteQuery<SyncFoodFoodLocalResponse>(
        `SELECT "id", "food_code" AS "foodCode", "locale_id" AS "localeId", "name", "simple_name" AS "simpleName", "alt_names" AS "altNames", "tags", "version", "updated_at" AS "updatedAt" FROM "food_food_locals" AS "FoodLocal" WHERE "FoodLocal"."food_code" = ? AND "FoodLocal"."locale_id" = ? LIMIT 1;`,
        [foodCode, localeId],
      );

      const categories = await getAllCategories(foodCode);

      const associatedFoodPrompts = await resolveAssociatedFoodPrompts(localeId, foodCode);
      const brandNames = await getBrands(localeId, foodCode);
      const nutrientInfo = await getNutrientKCalPer100G(localeId, foodCode);
      const portionSizeMethods = await resolveUserPortionSizeMethods(localeId, foodCode);
      const inheritableAttributes = await resolveInheritableAttributes(foodCode);
      const tags = await getAllTags(categories, []);

      const foodDataResponse = {
        associatedFoodPrompts: associatedFoodPrompts.map(r => ({
          foodCode: r.foodCode!,
          categoryCode: r.categoryCode!,
          promptText: JSON.parse(r.promptText || '{}') as Record<string, string>,
          linkAsMain: r.linkAsMain!,
          genericName: JSON.parse(r.genericName || '{}') as Record<string, string>,
          multiple: r.multiple!,
        })),
        brandNames,
        code: foodRecord.code,
        englishName: foodRecord.name || '',
        groupCode: foodRecord.foodGroupId || '',
        kcalPer100g: nutrientInfo.kcalPer100g,
        nutrientDataAvailable: nutrientInfo.nutrientDataAvailable,
        localName: foodLocal.name || '',
        portionSizeMethods: portionSizeMethods.map(psm => ({
          ...psm,
          orderBy: psm.orderBy!,
          method: psm.method! as PortionSizeMethodId,
          description: psm.description || '',
          useForRecipes: psm.useForRecipes!,
          conversionFactor: psm.conversionFactor!,
          parameters: psm.parameters ? JSON.parse(psm.parameters) : undefined,
        })),
        readyMealOption: inheritableAttributes.readyMealOption,
        reasonableAmount: inheritableAttributes.reasonableAmount,
        sameAsBeforeOption: inheritableAttributes.sameAsBeforeOption,
        categories,
        tags,
      };

      return foodDataResponse;
    }

    throw new Error('Failed to fetch food data');
  },

  getRecipeFood: async (localeId: string, code: string): Promise<RecipeFood> => {
    try {
      const { status, body } = await tsRestClient.food.recipeFood({
        params: { localeId, code },
      });

      if (status === 200) {
        return body! as unknown as RecipeFood;
      }
    }
    catch (_err) {
      void _err;
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to fetch recipe food data');
  },
};
