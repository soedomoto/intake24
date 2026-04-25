import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NodeStorage } from '../src/adapters/storage/NodeStorage';

const TEST_STORAGE_PATH = path.join(__dirname, 'test-storage-node.db');

describe('nodeStorage', () => {
  beforeAll(() => {
    if (fs.existsSync(TEST_STORAGE_PATH)) {
      fs.unlinkSync(TEST_STORAGE_PATH);
    }
  });

  afterAll(() => {
    if (fs.existsSync(TEST_STORAGE_PATH)) {
      fs.unlinkSync(TEST_STORAGE_PATH);
    }
  });

  it('should create storage instance', () => {
    const storage = new NodeStorage(TEST_STORAGE_PATH);
    expect(storage).toBeDefined();
  });

  it('should write and read buffer', async () => {
    const storage = new NodeStorage(TEST_STORAGE_PATH);
    const testData = new Uint8Array([1, 2, 3, 4, 5]);

    await storage.write(testData);
    const readData = await storage.read();

    expect(readData).toEqual(testData);
  });

  it('should return undefined for non-existent database', async () => {
    const nonExistentPath = path.join(__dirname, 'non-existent-db.db');
    const storage = new NodeStorage(nonExistentPath);
    const data = await storage.read();

    expect(data).toBeNull();
  });

  it('should handle empty buffer', async () => {
    const storage = new NodeStorage(TEST_STORAGE_PATH);
    const emptyData = new Uint8Array(0);

    await storage.write(emptyData);
    const readData = await storage.read();

    expect(readData).toEqual(emptyData);
  });
});
