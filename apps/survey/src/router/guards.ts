import type { NavigationGuard } from 'vue-router';
import type { RPCRequest, RPCResponse } from '../services/sync.service/worker.types';
import { HttpStatusCode, isAxiosError } from 'axios';
import type { SearchSortingAlgorithm, SurveyStatus } from '@intake24/common/surveys/survey';
import type { SyncSystemSurveyResponseSnake, SyncSystemSurveySchemeResponseSnake } from '@intake24/common/types/http';
import { surveyService } from '../services';
import { mainRpc } from '../services/sync.service';
import { useAuth, useSurvey, useUser } from '../stores';

export const feedbackParametersGuard: NavigationGuard = async (to, from, next) => {
  const {
    meta: { module } = {},
    params: { surveyId },
  } = to;

  const auth = useAuth();
  const survey = useSurvey();

  try {
    if (!survey.parametersLoaded)
      await survey.loadParameters(surveyId.toString());
  }
  catch (error) {
    if (isAxiosError(error) && error.response?.status === HttpStatusCode.Forbidden) {
      await auth.logout(true);
      next({ name: 'survey-login', params: { surveyId } });
      return;
    }
    throw error;
  }

  if (!survey.parametersLoaded) {
    next({ name: `${module}-error`, params: { surveyId } });
    return;
  }

  if (!survey.user?.showFeedback) {
    next({ name: 'survey-home', params: { surveyId } });
    return;
  }

  next();
};

export const surveyParametersGuard: NavigationGuard = async (_to, _from, next) => {
  // Data loading is handled in dataSyncMiddleware
  next();
};

export const surveyParametersErrorGuard: NavigationGuard = async (to, from, next) => {
  const {
    meta: { module } = {},
    params: { surveyId },
  } = to;

  if (useSurvey().parametersLoaded) {
    next({ name: `${module}-home`, params: { surveyId } });
    return;
  }

  next();
};

export const authGuard: NavigationGuard = async (to, from, next) => {
  const {
    params: { token },
  } = to;

  try {
    const auth = useAuth();
    await auth.logout(true);
    await auth.token({ token: token.toString() });

    if (auth.loggedIn) {
      const surveyId = useUser().profile?.surveyId;
      next(surveyId ? { name: 'survey-home', params: { surveyId } } : { name: 'home' });
      return;
    }

    if (auth.challenge) {
      next({
        name: 'survey-challenge',
        params: { surveyId: auth.challenge.surveyId },
        query: { auth: token },
      });
      return;
    }

    throw new Error('Unexpected error during authentication.');
  }
  catch {
    next({ name: 'home' });
  }
};

export const createUserGuard: NavigationGuard = async (to, from, next) => {
  const {
    params: { surveyId, token },
    query: { redirect },
  } = to;

  try {
    const { authToken } = await surveyService.createUser(surveyId.toString(), token.toString());
    const auth = useAuth();
    await auth.logout(true);
    await auth.token({ token: authToken });

    const view = typeof redirect === 'string' && ['home', 'recall', 'feedback'].includes(redirect) ? redirect : 'home';
    next({ path: `${surveyId}/${view}` });
  }
  catch {
    next({ name: 'home' });
  }
};

export const globalGuard: NavigationGuard = async (to, from, next) => {
  const {
    meta: { module } = {},
    query: { auth: token, ...query },
  } = to;
  let {
    params: { surveyId },
  } = to;

  const auth = useAuth();

  // Public pages
  if (module === 'public') {
    next();
    return;
  }

  // Try logging-in if we have authentication token
  if (typeof token === 'string' && token && !auth.loggedIn && !auth.challenge) {
    try {
      await auth.logout(true);
      await auth.token({ token });

      if (auth.loggedIn) {
        surveyId = useUser().profile?.surveyId ?? surveyId;
        next({ name: to.name ?? 'survey-home', params: { surveyId }, query });
        return;
      }

      if (auth.challenge) {
        next({
          name: 'survey-challenge',
          // @ts-expect-error TS doesn't narrow type based on store change
          params: { surveyId: auth.challenge.surveyId },
          query: { auth: token },
        });
        return;
      }
    }
    catch {
      next({ name: surveyId ? 'survey-login' : 'home', params: { surveyId } });
      return;
    }
  }

  // Login pages (credentials / token)
  if (module === 'login') {
    if (auth.loggedIn)
      next({ name: 'survey-home', params: { surveyId: useUser().profile?.surveyId ?? surveyId } });
    else next();
    return;
  }

  // Get logged-in user information if not yet loaded
  if (!auth.loggedIn)
    await auth.refresh(false);

  // Any other page (requires to be logged in)
  if (!auth.loggedIn) {
    if (surveyId)
      next({ name: 'survey-login', params: { surveyId } });
    else next({ name: 'home' });
    return;
  }

  next();
};

export const dataSyncMiddleware: NavigationGuard = async (to, _from, next) => {
  const { params: { surveyId } } = to;
  const survey = useSurvey();

  // setTimeout(() => {
  mainRpc.rpc<RPCRequest<'syncMaster'>, RPCResponse<'syncMaster'>>('syncMaster', { surveySlug: surveyId.toString() });
  // }, 3000);

  try {
    console.log('Data sync middleware - fetching survey info from sqlite worker', surveyId);

    const sSurveys = await mainRpc.rpc<RPCRequest<'proxyToWorker'>, SyncSystemSurveyResponseSnake[]>('proxyToWorker', {
      workerId: 'sqlite',
      method: 'sqliteExecute',
      payload: {
        query: `select s.* from system_surveys s where s.slug = ?`,
        values: [surveyId.toString()],
      },
    });
    const [{ id, slug, name, state, number_of_submissions_for_feedback, survey_scheme_id, search_settings, session, suspension_reason }] = sSurveys || [];
    const { sortingAlgorithm, matchScoreWeight } = JSON.parse(search_settings || '{}') as { sortingAlgorithm: string; matchScoreWeight: string };

    console.log(`Survey info for ${surveyId}:`, sSurveys);

    const sSurveySchemas = await mainRpc.rpc<RPCRequest<'proxyToWorker'>, SyncSystemSurveySchemeResponseSnake[]>('proxyToWorker', {
      workerId: 'sqlite',
      method: 'sqliteExecute',
      payload: {
        query: `select ss.* from system_survey_schemes ss WHERE ss.id = ?`,
        values: [survey_scheme_id],
      },
    });
    const [{ id: ssId, meals, prompts, settings }] = sSurveySchemas || [];

    survey.setParameters({
      id,
      slug: slug!,
      name: name!,
      state: state as SurveyStatus,
      locale: {
        id: '8',
        code: 'en_AU',
        respondentLanguageId: 'en',
      },
      surveyScheme: {
        id: ssId,
        meals: JSON.parse(meals || '[]'),
        prompts: JSON.parse(prompts || '{}'),
        settings: JSON.parse(settings || '{}'),
      },
      //   feedbackScheme: feedbackScheme
      //     ? {
      //       ...feedbackScheme.get(),
      //       cards: feedbackScheme.cards.map(card => ({
      //         ...card,
      //         image: `${imagesBaseUrl}/feedback/${card.image}.jpg`,
      //       })),
      //     }
      //     : undefined,
      numberOfSubmissionsForFeedback: number_of_submissions_for_feedback!,
      searchMatchScoreWeight: Number.parseFloat(matchScoreWeight!),
      searchSortingAlgorithm: sortingAlgorithm! as SearchSortingAlgorithm,
      session: JSON.parse(session || '{}'),
      suspensionReason: suspension_reason!,
    });
  }
  catch (error) {
    console.error('Error fetching survey info from sqlite worker', error);
  }

  // const parameters = await idbService.get('surveyInfo', surveyId.toString());
  // if (parameters) {
  //   survey.setParameters(parameters as SurveyEntryResponse);
  // }

  // Subscribe to sync updates and update IDB accordingly

  // syncWorker.postMessage({
  //   procedure: 'syncSurveyData',
  //   params: { surveyId: surveyId.toString() },
  // } as SyncWorkerParam);

  // getSync().subscribe(`surveys`, async (_version) => {
  //   console.log('survey updated', surveyId, _version);
  // });

  // getSync().subscribe(`parameters/surveys`, async (_version) => {
  //   console.log('survey parameters updated', surveyId, _version);
  //   await survey.loadParameters(surveyId.toString());
  //   idbService.set('surveyInfo', surveyId.toString(), cloneDeep(survey.parameters));
  // });

  // getSync().subscribe(`submissions/surveys/${surveyId}`, async (_version) => {
  //   console.log('survey submissions updated', surveyId, _version);
  //   const submissions = await userService.submissions(surveyId);
  //   for (const submission of submissions) {
  //     idbService.set('submission', submission.id, cloneDeep(submission));
  //   }
  // });

  next();
};
