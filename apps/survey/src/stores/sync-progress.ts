import type { SyncProgress } from '../services/sw.service/types';
import { defineStore } from 'pinia';

export interface SyncProgressState {
  visible: boolean;
  progress: SyncProgress | null;
}

export const useSyncProgress = defineStore('syncProgress', {
  state: (): SyncProgressState => ({
    visible: false,
    progress: null,
  }),

  getters: {
    isLoading: state => state.visible && state.progress !== null,
    displayPercentage: state => state.progress?.percentage ?? 0,
    displayStage: state => state.progress?.stage ?? 'complete',
  },

  actions: {
    setProgress(progress: SyncProgress) {
      this.progress = progress;
      this.visible = progress.stage !== 'complete';
    },

    showProgress() {
      this.visible = true;
    },

    hideProgress() {
      this.visible = false;
      this.progress = null;
    },

    reset() {
      this.visible = false;
      this.progress = null;
    },
  },
});
