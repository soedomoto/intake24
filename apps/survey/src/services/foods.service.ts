import type { SearchWorkerParam } from './sync.service/worker.types';
import type { RecipeFood } from '@intake24/common/types';

import type { FoodSearchResponse, UserFoodData } from '@intake24/common/types/http';
import http from './http.service';
import { runInWorker, searchWorker } from './sync.service/worker.service';

export type SearchOptions = {
  recipe?: boolean;
  hidden?: boolean;
  category?: string;
};

export default {
  search: async (
    surveySlug: string,
    description: string,
    options: SearchOptions = {},
  ): Promise<FoodSearchResponse> => {
    const { data } = await http.get<FoodSearchResponse>(`surveys/${surveySlug}/search`, {
      params: { description, ...options },
    });
    return data;
  },

  getData: async (localeId: string, foodCode: string): Promise<UserFoodData> => {
    console.log('Fetching food data for', { localeId, foodCode });

    const { data } = await runInWorker<UserFoodData>(searchWorker, {
      procedure: 'getFoodData',
      params: { localeId, foodCode },
    } as SearchWorkerParam);

    if (!data)
      throw new Error(`No data received for food ${foodCode} in locale ${localeId}`);

    // const { data } = await http.get<UserFoodData>(`foods/${localeId}/${foodCode}`);
    // console.log('Received food data', { data, workerData });

    return data;
  },

  getRecipeFood: async (localeId: string, code: string): Promise<RecipeFood> => {
    const { data } = await http.get<RecipeFood>(`foods/${localeId}/${code}/recipe-food`);
    return data;
  },
};
