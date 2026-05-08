import { IStorage } from '../../interfaces/IStorage';

export class NodeStorage implements IStorage {
  constructor(private path: string) {
    if (typeof window !== 'undefined') {
      throw new TypeError('NodeStorage cannot be used in browser environment');
    }
  }

  async read() {
    try {
      const { existsSync, readFileSync } = await import('node:fs');
      return existsSync(this.path) ? new Uint8Array(readFileSync(this.path)) : null;
    }
    catch (error) {
      console.error('Failed to read from NodeStorage:', error);
      return null;
    }
  }

  async write(data: Uint8Array) {
    try {
      const { writeFileSync } = await import('node:fs');
      writeFileSync(this.path, data);
    }
    catch (error) {
      console.error('Failed to write to NodeStorage:', error);
      throw error;
    }
  }
}
