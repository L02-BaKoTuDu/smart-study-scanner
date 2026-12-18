import type { SqlDatabase } from '../../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../../core/infrastructure/database/WriteCoordinator';
import { isBatchManifest, type BatchManifest, type BatchStore } from '../domain/BatchManifest';

export class SqliteBatchStore implements BatchStore {
  constructor(private readonly database: SqlDatabase, private readonly writes: WriteCoordinator) {}

  read(): Promise<BatchManifest | null> {
    return this.writes.run(async () => {
      const row = await this.database.get<{ manifest: string }>('SELECT manifest FROM capture_batch WHERE slot=1');
      if (!row) return null;
      const manifest: unknown = JSON.parse(row.manifest);
      if (!isBatchManifest(manifest)) throw new Error('Invalid batch manifest');
      return manifest;
    });
  }

  write(manifest: BatchManifest | null): Promise<void> {
    return this.writes.run(async () => {
      if (!manifest) {
        await this.database.run('DELETE FROM capture_batch WHERE slot=1');
        return;
      }
      if (!isBatchManifest(manifest)) throw new Error('Invalid batch manifest');
      await this.database.run('INSERT INTO capture_batch(slot,manifest) VALUES(1,?) ON CONFLICT(slot) DO UPDATE SET manifest=excluded.manifest',
        [JSON.stringify(manifest)]);
    });
  }
}
