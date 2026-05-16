import { tsRestClient } from './ts-rest.service';

export default {
  contents: async (localeId: string, code: string | undefined) => {
    try {
      const { status, body } = await tsRestClient.category.contents({
        params: { localeId, code: code! },
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to fetch category contents');
  },
  search: async (localeId: string, code: string | undefined, params: any) => {
    try {
      const { status, body } = await tsRestClient.category.browse({
        params: { localeId, code: code!, search: params.search },
        query: params,
      });
      if (status === 200) {
        return body!;
      }
    }
    // eslint-disable-next-line unused-imports/no-unused-vars
    catch (_err) {
      // When API-call is unsuccessful, fallback to SQLite
      return undefined as any;
    }

    throw new Error('Failed to search categories');
  },
};
