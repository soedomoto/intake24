import type { RPCRequest, RPCResponse } from './worker.types';
import { RpcProvider } from 'worker-rpc';

// export async function getParentLocale(localeId: string): Promise<SyncFoodFoodLocaleResponse | null> {
//   const [locale] = await idbService.getAllFromIndex<SyncFoodFoodLocaleResponse>('food_locale', 'id_idx', localeId);

//   if (!locale)
//     throw new Error(`Locale with ID ${localeId} not found`);

//   if (!locale.prototypeLocaleId)
//     return await getParentLocale(locale.prototypeLocaleId!);

//   return null;
// }

// async function getFoodLocal(localeId: string, foodCode: string): Promise<SyncFoodFoodLocalResponse | null> {
//   const [foodLocal] = await idbService.getAllFromIndex<SyncFoodFoodLocalResponse>('food_local', 'food_code_locale_id_idx', [foodCode, localeId]);
//   return foodLocal || null;
// }

// async function getFoodParentCategories(foodCode: string): Promise<string[]> {
//   const categories = await idbService.getAllFromIndex<SyncFoodFoodCategoryResponse>('food_category', 'food_code_idx', foodCode);
//   return sortBy(categories, ['categoryCode']).map(c => c.categoryCode);
// }

// async function getCategoryPortionSizeMethods(localeId: string, categoryCode: string) {
//   const categoryLocals = await idbService.getAllFromIndex<SyncFoodCategoryLocalResponse>('category_local', 'locale_id_category_code_idx', [localeId, categoryCode]);
//   const categoryPortionSizeMethods = await Promise.all(categoryLocals.map(c => idbService.getAllFromIndex<SyncFoodCategoryPortionSizeMethodResponse>('category_portion_size_method', 'category_local_id_idx', c.id)));

//   return sortBy(categoryPortionSizeMethods.flat(), ['orderBy']);
// }

// async function getCategoryParentCategories(categoryCodes: string[]): Promise<string[]> {
//   const categoryCategories = await idbService.getAllFromIndex<SyncFoodCategoryCategoryResponse>('category_category', 'subcategory_code_idx', categoryCodes);
//   return sortBy(categoryCategories, ['categoryCode']).map(cc => cc.categoryCode!).filter(c => c !== undefined);
// }

// async function getNearestLocalCategoryPortionSizeMethods(localeId: string, categoryCodes: string[]): Promise<SyncFoodCategoryPortionSizeMethodResponse[]> {
//   for (let i = 0; i < categoryCodes.length; ++i) {
//     const methods = await getCategoryPortionSizeMethods(localeId, categoryCodes[i]);

//     if (methods.length)
//       return methods;
//   }

//   const parents = await getCategoryParentCategories(categoryCodes);

//   if (parents.length)
//     return getNearestLocalCategoryPortionSizeMethods(localeId, parents);

//   return [];
// }

// async function resolvePortionSizeMethods(localeId: string, foodCode: string): Promise<(SyncCategoryPortionSizeMethodResponse | SyncFoodPortionSizeMethodResponse)[]> {
//   const foodLocal = await getFoodLocal(localeId, foodCode);
//   const portionSizeMethods = await idbService.getAllFromIndex<SyncFoodFoodPortionSizeMethodResponse>('food_portion_size_method', 'food_local_id_idx', foodLocal?.id);

//   if (portionSizeMethods.length)
//     return portionSizeMethods;

//   const parentCategories = await getFoodParentCategories(foodCode);

//   if (parentCategories.length) {
//     const categoryPortionSizeMethods = await getNearestLocalCategoryPortionSizeMethods(
//       localeId,
//       parentCategories,
//     );
//     if (categoryPortionSizeMethods.length)
//       return categoryPortionSizeMethods;
//   }

//   const prototypeLocale = await getParentLocale(localeId);

//   return prototypeLocale ? resolvePortionSizeMethods(prototypeLocale.id, foodCode) : [];
// }

// async function getFoodData(localeId: string, foodCode: string) {
//   console.log('Worker fetching food data for', { localeId, foodCode });

//   const [foodRecord] = await idbService.getAllFromIndex<SyncFoodFoodResponse>('food', 'code_idx', foodCode);
//   const [foodLocal] = await idbService.getAllFromIndex<SyncFoodFoodLocalResponse>('food_local', 'food_code_locale_id_idx', [foodCode, localeId]);
//   const [foodNutrient] = await idbService.getAllFromIndex<SyncFoodFoodNutrientResponse>('food_nutrient', 'food_local_id_idx', foodLocal?.id);
//   const [nutrientInfo] = await idbService.getAllFromIndex<SyncFoodNutrientTableRecordResponse>('nutrient_table_record', 'id_idx', foodNutrient?.nutrientTableRecordId);
//   const nutrients = await idbService.getAllFromIndex<SyncFoodNutrientTableRecordNutrientResponse>('nutrient_table_record_nutrient', 'nutrient_table_record_id_idx', nutrientInfo?.id);
//   const categories = await idbService.getAllFromIndex<SyncFoodFoodCategoryResponse>('food_category', 'food_code_idx', foodCode);
//   const categoryLocals = await Promise.all(categories.map(c => idbService.getAllFromIndex<SyncFoodCategoryLocalResponse>('category_local', 'category_code_idx', c.categoryCode)));
//   const kcalPer100g = nutrients.find(n => n.nutrientTypeId === '1')?.unitsPer100g || 0;

//   // @ts-expect-error - to be implemented
//   const userFood: UserFoodData = {
//     // associatedFoodPrompts,
//     // brandNames,
//     code: foodRecord.code || '',
//     englishName: foodRecord.name || '',
//     groupCode: foodRecord.foodGroupId || '',
//     kcalPer100g,
//     // nutrientDataAvailable: nutrientInfo.nutrientDataAvailable,
//     localName: foodLocal.name || '',
//     portionSizeMethods: await resolvePortionSizeMethods(localeId, foodCode),
//     // readyMealOption: inheritableAttributes.readyMealOption,
//     // reasonableAmount: inheritableAttributes.reasonableAmount,
//     // sameAsBeforeOption: inheritableAttributes.sameAsBeforeOption,
//     categories: categories.map(c => c.categoryCode) || [],
//     tags: categoryLocals.flat().reduce((acc, t) => acc.concat(t.tags || []), [] as string[]),
//   };

//   return userFood;
// }

// async function getAsServedSet(asServedSetId: string) {
//   const [[servedSet], servedImages] = await Promise.all([
//     idbService.getAllFromIndex<SyncFoodAsServedSetResponse>('as_served_set', 'id_idx', asServedSetId),
//     idbService.getAllFromIndex<SyncFoodAsServedImageResponse>('as_served_image', 'as_served_set_id_idx', asServedSetId),
//   ]);

//   const processedImages = await Promise.all([
//     servedSet.selectionImageId,
//     ...servedImages.map(image => image.imageId),
//     ...servedImages.map(image => image.thumbnailImageId),
//   ].map(id => idbService.getFromIndex<SyncFoodProcessedImageResponse>('processed_image', 'id_idx', id)));

//   if (servedSet) {
//     return {
//       id: servedSet.id,
//       label: servedSet.label,
//       description: servedSet.description,
//       selectionImageUrl: processedImages.find(img => img?.id === servedSet.selectionImageId)?.path?.as_served?.selection ?? '',
//       images: servedImages.map(image => ({
//         id: image.id,
//         label: image.label,
//         weight: image.weight,
//         mainImageUrl: processedImages.find(img => img?.id === image.imageId)?.path?.as_served?.main ?? '',
//         thumbnailUrl: processedImages.find(img => img?.id === image.thumbnailImageId)?.path?.as_served?.thumbnail ?? '',
//       })),
//     };
//   }
// }

// globalThis.onmessage = async (e) => {
//   const data = e.data as SearchWorkerParam;

//   console.log('SearchWorker received message', data.procedure, data.params);

//   if (data.procedure === 'getFoodData') {
//     const userFood = await getFoodData(data.params?.localeId || '', data.params?.foodCode || '');
//     postMessage({ ...data, data: userFood } as SearchWorkerParam);
//   }

//   if (data.procedure === 'getAsServedSet') {
//     const asServedSet = await getAsServedSet(data.params?.asServedSetId || '');
//     postMessage({ ...data, data: asServedSet } as SearchWorkerParam);
//   }
// };

let rpc: RpcProvider;

globalThis.onmessage = (event) => {
  if (event.data.type === 'INIT_PORT') {
    const port = event.data.port;
    rpc = new RpcProvider(msg => port.postMessage(msg));
    port.onmessage = (e: MessageEvent) => rpc.dispatch(e.data);

    // HANDLER: Let others call this worker
    rpc.registerRpcHandler('logMessage', async (msg) => {
      console.log(`[Worker Search] received: ${msg}`);
    });

    rpc.registerRpcHandler('getThreadStatus', async () => 'Worker Active');

    rpc.registerRpcHandler<RPCRequest<'getFoodData'>, RPCResponse<'getFoodData'> | null>('getFoodData', async () => {
      console.log(`[Worker Search] fetching food data`);
      // return getFoodData(localeId, foodCode);
      return null;
    });
  }
};
