<template>
  <v-container :class="{ 'pa-0': $vuetify.display.mobile }">
    <app-entry-screen :title="$t('common._')">
      <v-form @keydown="errors.clear($event.target.name)" @submit.prevent="(/* login('alias')) */ submit())">
        <v-card-text class="pa-6">
          <p>{{ $t('survey.moh.import.info1', `Select 'Import .csdb' to import users from MoH survey listing.`) }}</p>
          <p>{{ $t('survey.moh.import.info2', `This survey will take approximately 15 minutes.`) }}</p>
          <v-file-input
            v-model="data.params.file" :error-messages="errors.get('file')" hide-details="auto"
            :label="$t('common.file.sqlite', 'SQLite file to upload')" name="file" prepend-icon=""
            prepend-inner-icon="fas fa-database" variant="outlined" @change="errors.clear('file')"
          />
        </v-card-text>
        <v-card-text class="px-6 pb-6">
          <v-btn block color="primary" :disabled="!canContinue" rounded size="x-large" type="submit">
            {{ $t('common.action.continue') }}
          </v-btn>
        </v-card-text>
      </v-form>
      <!-- <captcha ref="captchaEl" @expired="expired" @verified="verified" /> -->
      <v-card-actions>
        <v-btn color="info" exact :to="{ name: 'survey-login', params: { surveyId } }" variant="text">
          <v-icon start>
            fas fa-angles-left
          </v-icon>
          {{ $t('common.login.back') }}
        </v-btn>
      </v-card-actions>
    </app-entry-screen>
  </v-container>
</template>

<script lang="ts" setup>
import type { Ref } from 'vue';
import { computed, onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import type { GetJobParams } from '@intake24/common/types/jobs';
import { useI18n } from '@intake24/i18n';
import { createClientFromBuffer } from '@intake24/sqlite-utils';
import { surveyService } from '@intake24/survey/services';
import { AppEntryScreen } from '@intake24/ui';
import { useMessages } from '@intake24/ui/stores';
import { useLogin } from './use-login';

type SurveyRespondentsBatchAddParam = GetJobParams<'SurveyRespondentsBatchAdd'>;
type RespondentsUploadForm = {
  type: 'SurveyRespondentsBatchAdd';
  params: SurveyRespondentsBatchAddParam & { file: File | null };
};

defineOptions({ name: 'ImportMohRespondents' });
const props = defineProps({
  surveyId: {
    type: String,
    required: true,
  },
});

const { i18n } = useI18n();
const router = useRouter();
const {
  // captchaEl,
  // captchaToken,
  errors,
  fetchSurveyPublicInfo,
  // login,
  // password,
  // resetCaptcha,
  showPassword,
  // status,
  survey,
  // username,
} = useLogin(props);

const data = ref({
  type: 'SurveyRespondentsBatchAdd',
  params: { surveyId: props.surveyId, file: null, data: [] },
}) as Ref<RespondentsUploadForm>;

showPassword.value = true;

const loading = ref(false);

const canContinue = computed(() => (
  /* status.value === 200 */
  data.value.params.file !== null
));

async function importMohRespondents() {
  loading.value = true;

  try {
    if (!data.value.params.file) {
      return;
    }

    const buffer = await data.value.params.file.arrayBuffer();
    const client = await createClientFromBuffer(new Uint8Array(buffer), { engine: 'sqljs' });
    const result = await client.$queryRaw<{ p4021_ros: string; p4022_ros: string }>(`SELECT p4021_ros, p4022_ros FROM ext_roster_rec`);

    data.value.params.data = result.map(r => ({ username: `[${r?.p4022_ros?.trim()}] ${r?.p4021_ros?.trim()}`, name: r?.p4021_ros?.trim() })) as SurveyRespondentsBatchAddParam['data'];
    await surveyService.importUsers(props.surveyId, data.value.params.data);

    useMessages().success(i18n.t('common.msg.imported', `Successfully imported ${data.value.params.data.length} respondents.`));
  }

  catch (_error) {
    useMessages().error(i18n.t('common.msg.imported', `Failed to import respondents. Please try again.`));
    console.error(_error);
  }
  finally {
    loading.value = false;
  }
}

async function submit() {
  await importMohRespondents();
}

onMounted(async () => {
  await fetchSurveyPublicInfo();
  if (survey.value?.openAccess !== true)
    await router.push({ name: 'home' });
});
</script>

<style lang="scss"></style>
