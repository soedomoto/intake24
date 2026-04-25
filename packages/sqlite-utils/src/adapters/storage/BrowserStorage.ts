import { IStorage } from '../../interfaces/IStorage';

export class BrowserStorage implements IStorage {
  constructor(private filename: string) {}
  async read() {
    try {
      const root = await navigator.storage.getDirectory();
      const fileHandle = await root.getFileHandle(this.filename);
      const file = await fileHandle.getFile();
      return new Uint8Array(await file.arrayBuffer());
    }
    catch { return null; }
  }

  async write(data: Uint8Array) {
    const root = await navigator.storage.getDirectory();
    const fileHandle = await root.getFileHandle(this.filename, { create: true });
    const writable = await fileHandle.createWritable();
    await writable.write(data.buffer.slice(data.byteOffset, data.byteOffset + data.byteLength) as ArrayBuffer);
    await writable.close();
  }
}
