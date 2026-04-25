import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { IStorage } from '../../interfaces/IStorage';

export class NodeStorage implements IStorage {
  constructor(private path: string) {}
  async read() {
    return existsSync(this.path) ? new Uint8Array(readFileSync(this.path)) : null;
  }

  async write(data: Uint8Array) {
    writeFileSync(this.path, data);
  }
}
