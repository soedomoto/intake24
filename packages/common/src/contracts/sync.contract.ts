import { initContract } from '@ts-rest/core';
import { checkDataBody, checkDataResponse, modelMetadataSchema, syncEntityBody, syncEntityParam, syncEntityResponse } from '../types/http';

export const sync = initContract().router({
  entities: {
    method: 'GET',
    path: '/sync/entities',
    responses: {
      200: modelMetadataSchema.array(),
    },
  },
  checkData: {
    method: 'POST',
    path: '/sync/check',
    body: checkDataBody.array(),
    responses: {
      200: checkDataResponse,
    },
  },
  entity: {
    method: 'POST',
    path: '/sync/version/:entity',
    pathParams: syncEntityParam,
    body: syncEntityBody,
    responses: {
      200: syncEntityResponse,
    },
  },
});
