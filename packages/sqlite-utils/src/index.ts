import { BrowserEngine } from './adapters/engine/BrowserEngine';
import { NodeEngine } from './adapters/engine/NodeEngine';
import { BrowserStorage } from './adapters/storage/BrowserStorage';
import { NodeStorage } from './adapters/storage/NodeStorage';
import { SQLiteClient } from './client';

export async function createClient(path: string): Promise<SQLiteClient> {
  if (typeof window !== 'undefined') {
    const storage = new BrowserStorage(path);
    const data = await storage.read();
    const engine = await BrowserEngine.create(data || undefined);
    return new SQLiteClient(engine, storage);
  }
  else {
    const storage = new NodeStorage(path);
    const data = await storage.read();
    const engine = new NodeEngine(data || undefined);
    return new SQLiteClient(engine, storage);
  }
}
