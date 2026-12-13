import { isUuid } from '../../core/contracts/ids';
import { err, ok, type Result } from '../../core/contracts/result';
import type { SqlDatabase } from '../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../core/infrastructure/database/WriteCoordinator';
import type { PrivateImageFiles } from '../../core/infrastructure/files/PrivateImageFiles';
import { createPrivateImageStore } from './data/PrivateImageStore';
import { SqliteLibrary } from './data/SqliteLibrary';
import { SaveDocument } from './domain/SaveDocument';
import type { LibraryError } from './domain/ocrWork';

/** Composition only. Bootstrap owns the migrated database and its lifetime. */
export function createLibraryModule(input: { database: SqlDatabase; writes: WriteCoordinator; files: PrivateImageFiles; now: () => number }) {
  const repository = new SqliteLibrary(input.database,input.writes);
  const images = createPrivateImageStore(input.files);
  const save = new SaveDocument(repository,images,input.now);
  return {
    commands: {
      save: save.execute.bind(save),
      async getSaveOutcome(id: string): Promise<Result<'absent' | 'saved' | 'deleted', LibraryError>> {
        if (!isUuid(id)) return err({ code: 'Validation', field: 'id' });
        try { return ok((await repository.receipt(id))?.disposition ?? 'absent'); }
        catch { return err({ code: 'DatabaseUnavailable' }); }
      },
    },
    queries: {
      get: repository.get.bind(repository), list: repository.list.bind(repository),
      subjects: repository.subjects.bind(repository), uncategorizedCount: repository.uncategorizedCount.bind(repository),
    },
    subscribe: repository.subscribe.bind(repository),
  };
}
