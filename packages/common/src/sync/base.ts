import type { ISyncService, SubscriptionCallback, SubscriptionHandle } from './types';
import { v4 as uuidv4 } from 'uuid';

export abstract class BaseSyncService implements ISyncService {
  protected connected: boolean = false;
  protected subscriptions: Map<string, Set<{ id: string; callback: SubscriptionCallback }>> = new Map();
  protected senderContext: string = `client_${uuidv4().substring(0, 8)}`;

  abstract connect(): Promise<void>;
  abstract disconnect(): Promise<void>;
  abstract publish<T = unknown>(topic: string, data: T, metadata?: Record<string, unknown>): Promise<void>;

  isConnected(): boolean {
    return this.connected;
  }

  subscribe<T = unknown>(topic: string, callback: SubscriptionCallback<T>): SubscriptionHandle {
    const subscriptionId = uuidv4();

    // Initialize topic subscriptions if needed
    if (!this.subscriptions.has(topic)) {
      this.subscriptions.set(topic, new Set());
      this.setupTopicListener(topic);
    }

    // Register subscription
    const subscription = { id: subscriptionId, callback };
    this.subscriptions.get(topic)!.add(subscription as any);

    return {
      id: subscriptionId,
      unsubscribe: () => this.unsubscribe(topic, subscriptionId),
    };
  }

  protected unsubscribe(topic: string, subscriptionId: string): void {
    const topicSubs = this.subscriptions.get(topic);
    if (!topicSubs)
      return;

    const subscription = Array.from(topicSubs).find(sub => sub.id === subscriptionId);
    if (subscription) {
      topicSubs.delete(subscription as any);
    }

    // Clean up if no more subscriptions
    if (topicSubs.size === 0) {
      this.subscriptions.delete(topic);
      this.teardownTopicListener(topic);
    }
  }

  async unsubscribeAll(topic: string): Promise<void> {
    this.subscriptions.delete(topic);
    this.teardownTopicListener(topic);
  }

  protected setupTopicListener(_topic: string): void {
    // To be implemented by subclasses
  }

  protected teardownTopicListener(_topic: string): void {
    // To be implemented by subclasses
  }

  protected emitToSubscribers<T = unknown>(topic: string, message: T): void {
    const topicSubs = this.subscriptions.get(topic);
    if (!topicSubs)
      return;

    topicSubs.forEach((subscription) => {
      try {
        subscription.callback(message);
      }
      catch (error) {
        console.error(`Error in subscription callback for topic "${topic}":`, error);
      }
    });
  }
}
