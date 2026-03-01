export type SyncWorkerSyncParam = {
  procedure: 'sync';
  params?: any[];
  data?: any;
};

export type SyncWorkerSyncSurveyDataParam = {
  procedure: 'syncSurveyData';
  params?: {
    surveyId: string;
  };
  data?: any;
};

export type SyncWorkerCacheImagesParam = {
  procedure: 'cacheImages';
  params?: string[];
  data?: any;
};

export type GetFoodDataParam = {
  procedure: 'getFoodData';
  params?: {
    localeId: string;
    foodCode: string;
  };
  data?: any;
};

export type GetAsServedSet = {
  procedure: 'getAsServedSet';
  params?: {
    asServedSetId: string;
  };
  data?: any;
};

export type SyncWorkerParam = { id?: string } & (SyncWorkerSyncParam | SyncWorkerSyncSurveyDataParam | SyncWorkerCacheImagesParam);
export type SearchWorkerParam = { id?: string } & (GetFoodDataParam | GetAsServedSet);
