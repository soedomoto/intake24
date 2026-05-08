import { initContract } from '@ts-rest/core';
import { checkDataBody, checkDataResponse, modelMetadataSchema, pushEntityRequestSchema, pushEntityResponseSchema, syncEntityBody, syncEntityParam, syncEntityResponseWithMeta } from '../types/http';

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
      200: syncEntityResponseWithMeta,
    },
  },
  push: {
    method: 'POST',
    path: '/sync/push/:entity',
    pathParams: syncEntityParam,
    body: pushEntityRequestSchema,
    responses: {
      200: pushEntityResponseSchema,
      409: modelMetadataSchema, // Conflict response (to be refined)
      401: modelMetadataSchema, // Unauthorized response (to be refined)
    },
  },
});
