import { err, ok, type Result } from '../../contracts/result';
import type { SqlDatabase, SqlExecutor } from './SqlDatabase';
import type { WriteCoordinator } from './WriteCoordinator';
import { librarySchema } from './migrations/001-library';
import { batchSchema } from './migrations/002-batch';

export type Migration = { readonly version: number; readonly apply: (transaction: SqlExecutor) => Promise<void> };
export type DatabaseOpenError = { readonly code: 'InvalidMigrationRegistry' | 'SchemaTooNew' | 'MigrationFailed' | 'DatabaseUnavailable' };
export const migrations: readonly Migration[] = [
  { version: 1, apply: (tx) => tx.exec(librarySchema) },
  { version: 2, apply: (tx) => tx.exec(batchSchema) },
];

export function migrateDatabase(database: SqlDatabase, writes: WriteCoordinator, registry = migrations): Promise<Result<number, DatabaseOpenError>> {
  return writes.run(async () => {
    if (!registry.length || registry.some((migration, index) => migration.version !== index + 1)) return err({ code: 'InvalidMigrationRegistry' });
    try {
      await database.exec('PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=5000;');
      const current = (await database.get<{ user_version: number }>('PRAGMA user_version'))?.user_version;
      if (!Number.isSafeInteger(current) || current === undefined || current < 0) return err({ code: 'DatabaseUnavailable' });
      if (current > registry.length) return err({ code: 'SchemaTooNew' });
      if (current === registry.length) return ok(current);
      // SQLite's backup API includes WAL contents. Never copy a live database file.
      if (current > 0) await database.backup();
      try {
        await database.exclusive(async (transaction) => {
          for (const migration of registry.slice(current)) await migration.apply(transaction);
          await transaction.exec(`PRAGMA user_version=${registry.length};`);
        });
      } catch { return err({ code: 'MigrationFailed' }); }
      return ok(registry.length);
    } catch { return err({ code: 'DatabaseUnavailable' }); }
  });
}
