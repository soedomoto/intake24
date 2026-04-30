/* eslint-disable import/no-mutable-exports */
import type { AxiosError } from 'axios';
import type { Router } from 'vue-router';
import type { AuthStoreDef } from '../stores';
import { initClient, tsRestFetchApi } from '@ts-rest/core';
import { initQueryClient } from '@ts-rest/vue-query';
import trim from 'lodash/trim';
import { authentication } from '@intake24/common/contracts/authentication.contract';
import { category } from '@intake24/common/contracts/category.contract';
import { food } from '@intake24/common/contracts/food.contract';
import { portionSize } from '@intake24/common/contracts/portion-size.contract';
import { surveyRespondent } from '@intake24/common/contracts/survey-respondent.contract';
import { survey } from '@intake24/common/contracts/survey.contract';
import { sync } from '@intake24/common/contracts/sync.contract';
import { profile } from '@intake24/common/contracts/user/profile.contract';
import type { SubscribeCallback } from '@intake24/ui/types';

const baseUrl = [import.meta.env.VITE_API_HOST, import.meta.env.VITE_API_URL]
  .map(item => trim(item, '/'))
  .join('/');

let isRefreshing = false;
let tokenSubscribers: SubscribeCallback[] = [];

const subscribeTokenRefresh = (cb: SubscribeCallback) => tokenSubscribers.push(cb);

function onTokenRefreshed(errRefreshing?: Error) {
  return tokenSubscribers.map(cb => cb(errRefreshing as AxiosError));
}

// Using whole contract resulting: Cannot access "node:stream.Readable" in client code
// Most likely from feedback.contract.ts
// Use it partially
const contract = { sync, user: { profile }, survey, surveyRespondent, category, food, authentication, portionSize };

export let tsRestClient = initClient(contract, {
  baseUrl,
  baseHeaders: {},
  api: args => tsRestFetchApi(args),
});

export let tsRestVueClient = initQueryClient(contract, {
  baseUrl,
  baseHeaders: {},
  api: args => tsRestFetchApi(args),
});

function mountBearerInterceptor(useAuth: AuthStoreDef) {
  const { accessToken } = useAuth();

  tsRestClient = initClient(contract, {
    baseUrl,
    baseHeaders: {
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
  });

  tsRestVueClient = initQueryClient(contract, {
    baseUrl,
    baseHeaders: {
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
  });
}

function mount401Interceptor(router: Router, useAuth: AuthStoreDef) {
  const auth = useAuth();

  tsRestClient = initClient(contract, {
    baseUrl,
    baseHeaders: {},
    api: async (args) => {
      const headers = args.headers;
      const { accessToken } = auth;

      if (accessToken)
        headers.Authorization = `Bearer ${accessToken}`;

      const response = await tsRestFetchApi({ ...args, headers });

      // Exclude non-401s and sign-in 401s (/login/alias and /login/token/:token)
      if (response.status !== 401 || args.path?.includes('auth/login')) {
        return response;
      }

      // Refresh token has failed. Logout the user
      if (args.path?.includes('auth/refresh')) {
        isRefreshing = false;

        await auth.logout();
        const { name, params: { surveyId } = {} } = router.currentRoute.value;

        if (surveyId && name !== 'survey-login')
          router.push({ name: 'survey-login', params: { surveyId } });

        return response;
      }

      if (!isRefreshing) {
        isRefreshing = true;

        auth
          .refresh()
          .then(() => {
            isRefreshing = false;
            onTokenRefreshed();
            tokenSubscribers = [];
          })
          .catch((err) => {
            isRefreshing = false;
            onTokenRefreshed(err);
            tokenSubscribers = [];
          });
      }

      return new Promise((resolve) => {
        subscribeTokenRefresh(async (errRefreshing) => {
          if (errRefreshing) {
            resolve(response);
            return;
          }

          const { accessToken: newAccessToken } = auth;
          const retryHeaders = args.headers;

          if (newAccessToken)
            retryHeaders.Authorization = `Bearer ${newAccessToken}`;

          const retryResponse = await tsRestFetchApi({ ...args, headers: retryHeaders });
          resolve(retryResponse);
        });
      });
    },
  });
}

function mountInterceptors(router: Router, useAuth: AuthStoreDef) {
  mountBearerInterceptor(useAuth);
  mount401Interceptor(router, useAuth);
}

function init(router: Router, useAuth: AuthStoreDef) {
  mountInterceptors(router, useAuth);
}

export const tsRestService = {
  client: tsRestClient,
  vueClient: tsRestVueClient,
  init,
};

export type TsRestService = typeof tsRestService;
