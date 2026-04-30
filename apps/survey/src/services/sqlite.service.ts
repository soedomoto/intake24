import { createClient, SQLiteClient } from '@intake24/sqlite-utils';

let intakeSqliteClient: SQLiteClient | null = null;
export async function getIntake24SQLiteClient() {
  if (!intakeSqliteClient) {
    intakeSqliteClient = await createClient('/intake24.sqlite3', { engine: 'sqlite-wasm' });
  }

  return intakeSqliteClient;
}
