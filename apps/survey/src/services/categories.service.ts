import { tsRestClient } from './ts-rest.service';

export default {
  contents: async (localeId: string, code?: string) => {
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
  header: async (localeId: string, code: string) => {
    try {
      const { status, body } = await tsRestClient.category.header({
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

    throw new Error('Failed to fetch category header');
  },
  search: async (localeId: string, code: string, params: any) => {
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

    throw new Error('Failed to fetch category search results');
  },
};
