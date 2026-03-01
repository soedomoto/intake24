import type { SyncConfig } from './types';
import { ApolloClient, ApolloLink, gql, HttpLink, InMemoryCache } from '@apollo/client';
import { ErrorLink } from '@apollo/client/link/error';
import { BaseSyncService } from './base';

/**
 * AWS AppSync implementation of pub/sub using GraphQL subscriptions
 */
export class AppSyncService extends BaseSyncService {
  private client: ApolloClient | null = null;
  private config: SyncConfig['appsync'];
  private activeSubscriptions: Map<string, any> = new Map();

  constructor(config: SyncConfig['appsync']) {
    super();
    this.config = config;
  }

  async connect(): Promise<void> {
    if (!this.config) {
      throw new Error('AppSync configuration is missing');
    }

    if (this.connected)
      return;

    try {
      const errorLink = new ErrorLink(({ error }) => {
        if (error) {
          console.error(
            `[Sync] GraphQL error: ${error.message}`,
          );
        }
      });

      const httpLink = new HttpLink({
        uri: this.config.endpoint,
        credentials: 'include',
        headers: {
          'x-api-key': this.config.apiKey,
        },
      });

      this.client = new ApolloClient({
        link: ApolloLink.from([errorLink, httpLink]),
        cache: new InMemoryCache(),
      });

      this.connected = true;
      console.log('[Sync] AppSync connected');
    }
    catch (error) {
      console.error('[Sync] AppSync connection failed:', error);
      throw error;
    }
  }

  async disconnect(): Promise<void> {
    this.activeSubscriptions.forEach((subscription) => {
      subscription.unsubscribe();
    });

    this.activeSubscriptions.clear();
    this.subscriptions.clear();

    if (this.client) {
      await this.client.stop();
    }

    this.connected = false;
    console.log('[Sync] AppSync disconnected');
  }

  async publish<T = unknown>(
    topic: string,
    data: T,
    _metadata?: Record<string, unknown>,
  ): Promise<void> {
    if (!this.connected || !this.client) {
      throw new Error('AppSync not connected');
    }

    try {
      const mutation = gql`
        mutation PublishMessage($input: PublishMessageInput!) {
          publishMessage(input: $input) {
            id
            topic
            timestamp
          }
        }
      `;

      await this.client.mutate({
        mutation,
        variables: {
          input: {
            topic,
            message: JSON.stringify(data),
          },
        },
      });

      console.log(`[Sync] Published to topic "${topic}"`);
    }
    catch (error) {
      console.error(`[Sync] Failed to publish to topic "${topic}":`, error);
      throw error;
    }
  }

  protected setupTopicListener(topic: string): void {
    if (!this.client)
      return;

    const subscription = gql`
      subscription OnMessagePublished($topic: String!) {
        onMessagePublished(topic: $topic) {
          id
          topic
          timestamp
          data
          sender
        }
      }
    `;

    const observable = this.client.subscribe({
      query: subscription,
      variables: { topic },
    });

    const subscriptionObj = observable.subscribe({
      next: (result: any) => {
        const message = result.data?.onMessagePublished;
        if (message && message.sender !== this.senderContext) {
          this.emitToSubscribers(topic, message);
        }
      },
      error: (error) => {
        console.error(`[Sync] Subscription error for topic "${topic}":`, error);
      },
    });

    this.activeSubscriptions.set(topic, subscriptionObj);
    console.log(`[Sync] Listening to AppSync topic "${topic}"`);
  }

  protected teardownTopicListener(topic: string): void {
    const subscription = this.activeSubscriptions.get(topic);
    if (subscription) {
      subscription.unsubscribe();
      this.activeSubscriptions.delete(topic);
      console.log(`[Sync] Stopped listening to AppSync topic "${topic}"`);
    }
  }
}
