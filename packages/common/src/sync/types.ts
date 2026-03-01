export interface SyncMessage<T = unknown> {
  id: string;
  timestamp: number;
  topic: string;
  data: T;
  sender?: string;
}

export type SubscriptionCallback<T = unknown> = (message: T) => void;

export interface SubscriptionHandle {
  unsubscribe: () => void | Promise<void>;
  id: string;
}

export interface ISyncService {
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  isConnected: () => boolean;
  publish: <T = unknown>(topic: string, data: T, metadata?: Record<string, unknown>) => Promise<void>;
  subscribe: <T = unknown>(topic: string, callback: SubscriptionCallback<T>) => SubscriptionHandle;
  unsubscribeAll: (topic: string) => Promise<void>;
}

export type SyncServiceType = 'firebase' | 'appsync';

export interface SyncConfig {
  service: SyncServiceType;
  firebase?: {
    apiKey: string;
    projectId: string;
    messagingSenderId: string;
    appId: string;
    databaseURL: string;
  };
  appsync?: {
    endpoint: string;
    apiKey: string;
    region: string;
  };
}
