<template>
  <div class="survey-layout">
    <!-- Sync Progress Indicator -->
    <Transition name="slide-fade">
      <div v-if="syncProgress.visible" class="sync-progress-float">
        <v-card class="sync-progress-float-card" elevation="8">
          <v-card-text
            class="pa-4 d-flex align-center justify-center"
          >
            <v-progress-circular
              color="primary"
              :size="64"
              :value="syncProgress.displayPercentage"
              :width="4"
            >
              <span class="text-caption font-weight-bold">{{ syncProgress.displayPercentage }}%</span>
            </v-progress-circular>
          </v-card-text>
        </v-card>
      </div>
    </Transition>

    <RouterView />
  </div>
</template>

<script lang="ts" setup>
import { onMounted } from 'vue';
import { syncMaster } from '@intake24/survey/services/sw.service';
import { useSyncProgress } from '@intake24/survey/stores/sync-progress';

defineOptions({
  name: 'SurveyIndex',
});

const props = defineProps({
  surveyId: {
    type: String,
    required: true,
  },
});

const syncProgress = useSyncProgress();

onMounted(async () => {
  await syncMaster?.(
    { surveySlug: props.surveyId, force: true },
    async (progress) => {
      syncProgress.setProgress(progress);
    },
  );
});
</script>

<style lang="scss" scoped>
.sync-progress-float {
  position: fixed;
  bottom: 24px;
  right: 24px;
  z-index: 1000;
}

.sync-progress-float-card {
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.slide-fade-enter-active,
.slide-fade-leave-active {
  transition: all 0.3s ease;
}

.slide-fade-enter-from {
  transform: translateX(100%) translateY(100%);
  opacity: 0;
}

.slide-fade-leave-to {
  transform: translateX(100%) translateY(100%);
  opacity: 0;
}
</style>
