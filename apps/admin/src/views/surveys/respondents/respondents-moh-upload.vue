<template>
  <v-dialog v-model="dialog" :fullscreen="$vuetify.display.smAndDown" max-width="600px">
    <template #activator="{ props }">
      <v-list-item key="respondentsUpload" link v-bind="props">
        <v-list-item-title>
          <v-icon icon="$upload" start />
          {{ $t('surveys.respondents.moh.upload._', 'Respondents MoH Upload') }}
        </v-list-item-title>
      </v-list-item>
    </template>
    <v-card :tile="$vuetify.display.smAndDown">
      <v-toolbar color="secondary">
        <v-icon end icon="$upload" />
        <v-toolbar-title>
          {{ $t(`surveys.respondents.moh.upload.title`, 'Survey respondents MoH bulk upload') }}
        </v-toolbar-title>
      </v-toolbar>
      <v-form @submit.prevent="submit">
        <v-card-text>
          <v-container>
            <v-row>
              <v-col cols="12" sm>
                <v-file-input
                  v-model="data.params.file" :error-messages="errors.get('file')" hide-details="auto"
                  :label="$t('common.file.sqlite', 'SQLite file to upload')" name="file" prepend-icon=""
                  prepend-inner-icon="fas fa-database" variant="outlined" @change="errors.clear('file')"
                />
              </v-col>
              <v-col cols="12" sm="auto">
                <v-btn block color="primary" :disabled="false" size="x-large" type="submit">
                  <v-icon icon="$upload" start />
                  {{ $t('surveys.respondents.upload.submit') }}
                </v-btn>
              </v-col>
            </v-row>
            <!-- <polls-job-list v-bind="{ jobs }" /> -->
          </v-container>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn class="font-weight-bold" color="info" variant="text" @click.stop="close">
            {{ $t('common.action.close') }}
          </v-btn>
        </v-card-actions>
      </v-form>
    </v-card>
  </v-dialog>
</template>

<script lang="ts">
import { computed, defineComponent } from 'vue';
import { usePollsForJobs } from '@intake24/admin/components/jobs/use-polls-for-jobs';
import { useForm } from '@intake24/admin/composables';
import type { JobAttributes } from '@intake24/common/types/http/admin';
import type { GetJobParams } from '@intake24/common/types/jobs';
import { createClientFromBuffer } from '@intake24/sqlite-utils';

type SurveyRespondentsBatchAddParam = GetJobParams<'SurveyRespondentsBatchAdd'>;
type RespondentsUploadForm = {
  type: 'SurveyRespondentsBatchAdd';
  params: SurveyRespondentsBatchAddParam & { file: File | null };
};

export default defineComponent({
  name: 'RespondentsMohUpload',
  props: {
    surveyId: {
      type: String,
      required: true,
    },
  },
  setup(props) {
    const jobType = 'SurveyRespondentsBatchAdd';
    const jobQuery = computed(() => ({ surveyId: props.surveyId }));

    const { data, errors, post, reset } = useForm<RespondentsUploadForm>(
      {
        data: {
          type: 'SurveyRespondentsBatchAdd',
          params: { surveyId: props.surveyId, file: null, data: [] },
        },
        config: { multipart: true },
      },
    );
    const { dialog, jobs, jobInProgress, startPolling } = usePollsForJobs(jobType, jobQuery);

    const close = () => {
      reset();
      dialog.value = false;
    };

    const submit = async () => {
      if (!data.value.params.file) {
        errors.clear('file');
        (errors.errors as any).value = { ...(errors.errors as any).value, file: ['Please select a file to upload'] };
        return;
      }

      try {
        const buffer = await data.value.params.file.arrayBuffer();
        const client = await createClientFromBuffer(new Uint8Array(buffer), { engine: 'sqljs' });
        const result = await client.$queryRaw<{ p4021_ros: string; p4022_ros: string }>(`SELECT p4021_ros, p4022_ros FROM ext_roster_rec`);

        data.value.params.data = result.map(r => ({ username: `[${r?.p4022_ros?.trim()}] ${r?.p4021_ros?.trim()}`, name: r?.p4021_ros?.trim() })) as SurveyRespondentsBatchAddParam['data'];

        if (jobInProgress.value)
          return;

        const job = await post<JobAttributes>(`admin/surveys/${props.surveyId}/tasks`);

        jobs.value.unshift(job);
        await startPolling();
      }
      catch (error) {
        errors.clear('file');
        (errors.errors as any).value = { ...(errors.errors as any).value, file: [error instanceof Error ? error.message : String(error)] };
      }
    };

    return {
      dialog,
      data,
      errors,
      submit,
      close,
    };
  },
});
</script>
