import type { HttpClient } from '@intake24/ui/types';
import { TsRestService } from './services';

declare module 'vue' {
  interface ComponentCustomProperties {
    $http: HttpClient;
    $tsRest: TsRestService;

    // loading mixin
    isAppLoading: boolean;
  }
}

declare global {
  interface Navigator {
    userLanguage: string;
  }
}
