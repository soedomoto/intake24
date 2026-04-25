export interface IStorage {
  read: () => Promise<Uint8Array | null>;
  write: (data: Uint8Array) => Promise<void>;
}
