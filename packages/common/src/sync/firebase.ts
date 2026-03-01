import type { DatabaseReference } from 'firebase/database';
import type { SyncConfig } from './types';
import { initializeApp } from 'firebase/app';
import {
  Database,
  getDatabase,
  off,
  onValue,
  ref,
  update,
} from 'firebase/database';
import { BaseSyncService } from './base';

export class FirebaseService extends BaseSyncService {
  private db: Database | null = null;
  private topicRefs: Map<string, DatabaseReference> = new Map();
  private config: SyncConfig['firebase'];

  constructor(config: SyncConfig['firebase']) {
    super();
    this.config = config;
  }

  async connect(): Promise<void> {
    if (!this.config) {
      throw new Error('Firebase configuration is missing');
    }

    if (this.connected) {
      return;
    }

    try {
      const app = initializeApp({
        apiKey: this.config.apiKey,
        projectId: this.config.projectId,
        messagingSenderId: this.config.messagingSenderId,
        appId: this.config.appId,
        databaseURL: this.config.databaseURL,
      });

      this.db = getDatabase(app);
      this.connected = true;
      console.log('[Sync] Firebase connected');
    }
    catch (error) {
      console.error('[Sync] Firebase connection failed:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    if (!this.db)
      return;

    // Unsubscribe from all topics
    this.topicRefs.forEach((ref) => {
      off(ref);
    });

    this.topicRefs.clear();
    this.subscriptions.clear();
    this.connected = false;
    console.log('[Sync] Firebase disconnected');
  }

  async publish<T = unknown>(topic: string, data: T, _metadata?: Record<string, unknown>): Promise<void> {
    if (!this.connected || !this.db) {
      throw new Error('Firebase not connected');
    }

    try {
      const topicRef = ref(this.db, `${topic}`);
      await update(topicRef, data as any);
      console.log(`[Sync] Published to topic "${topic}"`);
    }
    catch (error) {
      console.error(`[Sync] Failed to publish to topic "${topic}":`, error);
      throw error;
    }
  }

  protected setupTopicListener(topic: string): void {
    if (!this.db)
      return;

    console.debug(`[Sync] Setting up Firebase listener for topic "${topic}"`);

    const topicRef = ref(this.db, `${topic}`);
    this.topicRefs.set(topic, topicRef);

    onValue(topicRef, (snapshot) => {
      const data = snapshot.val();
      if (!data)
        return;

      this.emitToSubscribers(topic, data);
    });

    console.log(`[Sync] Listening to Firebase topic "${topic}"`);
  }

  protected teardownTopicListener(topic: string): void {
    const topicRef = this.topicRefs.get(topic);
    if (topicRef) {
      off(topicRef);
      this.topicRefs.delete(topic);
      console.log(`[Sync] Stopped listening to Firebase topic "${topic}"`);
    }
  }
}
