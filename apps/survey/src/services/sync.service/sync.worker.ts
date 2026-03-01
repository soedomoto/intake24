import type { SyncWorkerParam } from './worker.types';
import chunk from 'lodash/chunk';
import cloneDeep from 'lodash/cloneDeep';
// import { useSurvey } from '@intake24/survey/stores/survey';
import { filter } from '../../util';
import idbService from '../idb.service';
import { getSync, initializeSync } from '../sync.service';
import { tsRestClient } from '../ts-rest.service';
import userService from '../user.service';

// Subscribe to sync updates and update IDB accordingly

async function sync(_params?: any[]) {
  await initializeSync();

  getSync().subscribe<Record<string, string>>(`foods`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([code, version]) => ({ code, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.foods({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async food => (
          idbService.set('food', food.code, food)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`categories`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([code, version]) => ({ code, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.categories({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async category => (
          idbService.set('category', category.code, category)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`category_categories`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([categoryCode, version]) => ({ categoryCode, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.categoryCategories({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async cc => (
          idbService.set('category_category', `${cc.subcategoryCode}-${cc.categoryCode}`, cc)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`category_portion_size_methods`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.categoryPortionSizeMethods({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async cpsm => (
          idbService.set('category_portion_size_method', cpsm.id, cpsm)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`category_locals`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.categoryLocals({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async categoryLocal => (
          idbService.set('category_local', categoryLocal.id, categoryLocal)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`food_locals`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.foodLocals({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async foodLocal => (
          idbService.set('food_local', foodLocal.id, foodLocal)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`food_groups`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.foodGroups({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async foodGroup => (
          idbService.set('food_group', foodGroup.id, foodGroup)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`food_categories`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([foodCode, version]) => ({ foodCode, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.foodCategories({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async foodCategory => (
          idbService.set('food_category', `${foodCategory.foodCode}-${foodCategory.categoryCode}`, foodCategory)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`food_locales`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.foodLocales({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async locale => (
          idbService.set('food_locale', locale.id, locale)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`food_portion_size_methods`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.foodPortionSizeMethods({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async psm => (
          idbService.set('food_portion_size_method', psm.id, psm)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`food_nutrients`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([foodLocalId, version]) => ({ foodLocalId, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.foodNutrients({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async nutrient => (
          idbService.set('food_nutrient', `${nutrient.foodLocalId}-${nutrient.nutrientTableRecordId}`, nutrient)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`nutrient_tables`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.nutrientTables({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async nutrientTable => (
          idbService.set('nutrient_table', nutrientTable.id, nutrientTable)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`nutrient_table_records`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.nutrientTableRecords({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async nutrientTableRecord => (
          idbService.set('nutrient_table_record', nutrientTableRecord.id, nutrientTableRecord)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`nutrient_table_record_nutrients`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.nutrientTableRecordNutrients({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async ntrn => (
          idbService.set('nutrient_table_record_nutrient', ntrn.id, ntrn)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`as_served_sets`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.asServedSets({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async asServedSet => (
          idbService.set('as_served_set', asServedSet.id, asServedSet)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`as_served_images`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.asServedImages({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async asServedImage => (
          idbService.set('as_served_image', asServedImage.id, asServedImage)
        )));
      }
    }
  });

  getSync().subscribe<Record<string, string>>(`processed_images`, async (diff) => {
    const params = filter(Object.entries(diff), ([, version]) => !!version).map(([id, version]) => ({ id, version }));

    for (const batch of chunk(params, 500)) {
      const { status, body } = await tsRestClient.processedImages({ body: batch });
      if (status === 200) {
        await Promise.all(body.map(async processedImage => (
          idbService.set('processed_image', processedImage.id, processedImage)
        )));

        // Send to main thread to update image cache via service worker
        postMessage({
          id: crypto.randomUUID(),
          procedure: 'cacheImages',
          params: body.reduce((arr, i) => ([
            ...arr,
            i?.path?.as_served?.main || '',
            i?.path?.as_served?.selection || '',
            i?.path?.as_served?.thumbnail || '',
            i?.path?.guide?.main || '',
            i?.path?.guide?.selection || '',
            i?.path?.guide?.thumbnail || '',
          ]), [] as string[]).filter(url => !!url),
        } as SyncWorkerParam);
      }
    }
  });
}

async function syncSurveyData(surveyId: string) {
  // const survey = useSurvey();

  getSync().subscribe(`surveys`, async (_version) => {
    console.log('survey updated', surveyId, _version);
  });

  // getSync().subscribe(`parameters/surveys`, async (_version) => {
  //   console.log('survey parameters updated', surveyId, _version);
  //   await survey.loadParameters(surveyId.toString());
  //   idbService.set('surveyInfo', surveyId.toString(), cloneDeep(survey.parameters));
  // });

  getSync().subscribe(`submissions/surveys/${surveyId}`, async (_version) => {
    console.log('survey submissions updated', surveyId, _version);
    const submissions = await userService.submissions(surveyId);
    for (const submission of submissions) {
      idbService.set('submission', submission.id, cloneDeep(submission));
    }
  });
}

globalThis.onmessage = async (e) => {
  const data = e.data as SyncWorkerParam;

  console.log('SyncWorker received message', data.procedure);

  if (data.procedure === 'sync') {
    await sync(data.params);
    postMessage({ id: data.id } as Omit<SyncWorkerParam, 'params'>);
  }

  if (data.procedure === 'syncSurveyData') {
    await syncSurveyData(data.params?.surveyId || '');
    postMessage({ id: data.id } as Omit<SyncWorkerParam, 'params'>);
  }
};
