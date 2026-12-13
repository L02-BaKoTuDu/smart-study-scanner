import * as SQLite from 'expo-sqlite';
import { err, ok, type Result } from '../../contracts/result';
import type { SqlDatabase, SqlExecutor, SqlValue } from './SqlDatabase';
import { migrateDatabase, type DatabaseOpenError } from './migrateDatabase';
import { WriteCoordinator } from './WriteCoordinator';

function executor(database: SQLite.SQLiteDatabase): SqlExecutor {
  return {
    exec: (sql) => database.execAsync(sql),
    run: (sql, parameters: readonly SqlValue[] = []) => database.runAsync(sql, [...parameters]),
    get: <T>(sql: string, parameters: readonly SqlValue[] = []) => database.getFirstAsync<T>(sql, [...parameters]),
    all: <T>(sql: string, parameters: readonly SqlValue[] = []) => database.getAllAsync<T>(sql, [...parameters]),
  };
}

export async function openSqlDatabase(name = 'library.db'): Promise<SqlDatabase> {
  if (name !== 'library.db' && !/^verification-[a-z0-9-]{1,60}\.db$/.test(name)) throw new Error('Invalid owned database name');
  const database = await SQLite.openDatabaseAsync(name, { useNewConnection: true });
  return {
    ...executor(database),
    async exclusive<T>(work: (transaction: SqlExecutor) => Promise<T>) {
      // SDK's exclusive helper opens a fresh connection then BEGIN, without a
      // pre-BEGIN configuration hook. Foreign keys are connection-local and
      // cannot be enabled inside a transaction. Configure our dedicated handle
      // before BEGIN IMMEDIATE so unrelated reads cannot join this transaction.
      const tx = await SQLite.openDatabaseAsync(name, { useNewConnection: true });
      try {
        await tx.execAsync('PRAGMA foreign_keys=ON; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000; BEGIN IMMEDIATE;');
        const result = await work(executor(tx));
        await tx.execAsync('COMMIT');
        return result;
      } catch (error) {
        try { await tx.execAsync('ROLLBACK'); } catch { /* Preserve original failure/ack ambiguity. */ }
        throw error;
      } finally { await tx.closeAsync(); }
    },
    async backup() {
      const snapshot = await SQLite.openDatabaseAsync(`${name}.preupgrade`, { useNewConnection: true });
      try { await SQLite.backupDatabaseAsync({ sourceDatabase: database, destDatabase: snapshot }); }
      finally { await snapshot.closeAsync(); }
    },
    close: () => database.closeAsync(),
  };
}

export async function openLibraryDatabase(writes: WriteCoordinator): Promise<Result<SqlDatabase, DatabaseOpenError>> {
  let database: SqlDatabase | undefined;
  try {
    database = await openSqlDatabase();
    const migrated = await migrateDatabase(database, writes);
    if (migrated.ok) return ok(database);
    await database.close();
    return migrated;
  } catch {
    try { await database?.close(); } catch { /* Keep the safe startup failure. */ }
    return err({ code: 'DatabaseUnavailable' });
  }
}
