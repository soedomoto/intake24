import * as fs from 'node:fs';
import * as path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { NodeSqlJsEngine } from '../src/adapters/engine/node/sqljs';

const TEST_DB_PATH = path.join(__dirname, 'test-sqljs-node.db');

describe('sqljs-node Engine', () => {
  beforeAll(() => {
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  afterAll(() => {
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
  });

  it('should create database instance with storage', async () => {
    const { engine, storage } = await NodeSqlJsEngine.create(TEST_DB_PATH, false);
    expect(engine).toBeDefined();
    expect(storage).toBeDefined();
  });

  it('should execute SQL statements', async () => {
    const { engine } = await NodeSqlJsEngine.create(TEST_DB_PATH, false);
    await engine.exec('CREATE TABLE test (id INTEGER PRIMARY KEY, name TEXT)');
    await engine.exec('INSERT INTO test (name) VALUES (\'hello\')');
  });

  it('should perform parameterized queries', async () => {
    const { engine } = await NodeSqlJsEngine.create(TEST_DB_PATH, false);
    await engine.exec('CREATE TABLE IF NOT EXISTS test (id INTEGER PRIMARY KEY, name TEXT)');
    await engine.exec('INSERT INTO test (name) VALUES (\'world\')');

    const results = await engine.query<{ id: number; name: string }>('SELECT * FROM test WHERE name = ?', ['world']);
    expect(results.length).toBe(1);
    expect(results[0].name).toBe('world');
  });

  it('should serialize database', async () => {
    const { engine } = await NodeSqlJsEngine.create(TEST_DB_PATH, false);
    await engine.exec('CREATE TABLE serialize_test (value TEXT)');
    await engine.exec('INSERT INTO serialize_test (value) VALUES (\'test\')');

    const buffer = await engine.serialize();
    expect(buffer).toBeInstanceOf(Uint8Array);
    expect(buffer.length).toBeGreaterThan(0);
  });

  it('should load real test database', async () => {
    const testDbPath = path.join(__dirname, '../test-data/Data_Roster.sqlite');
    const buffer = fs.readFileSync(testDbPath);

    const { engine } = await NodeSqlJsEngine.create(TEST_DB_PATH, false);
    await engine.load(buffer);

    const results = await engine.query('SELECT name FROM sqlite_master WHERE type = ?', ['table']);
    expect(results.length).toBeGreaterThan(0);
  });
});
