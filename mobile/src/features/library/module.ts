import { isUuid, type IdGenerator } from '../../core/contracts/ids';
import { err, ok, type Result } from '../../core/contracts/result';
import type { SqlDatabase } from '../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../core/infrastructure/database/WriteCoordinator';
import type { PrivateImageFiles } from '../../core/infrastructure/files/PrivateImageFiles';
import { createPrivateImageStore } from './data/PrivateImageStore';
import { SqliteLibrary } from './data/SqliteLibrary';
import { SqliteDocumentManagement } from './data/SqliteDocumentManagement';
import { SqliteOcrWork } from './data/SqliteOcrWork';
import { SqliteSubjectImporter } from './data/SqliteSubjectImporter';
import { SqliteSubjects } from './data/SqliteSubjects';
import { SaveDocument } from './domain/SaveDocument';
import type { LibraryError } from './domain/ocrWork';
import type { Telemetry } from '../../core/contracts/telemetry';
import { observeSave } from './application/observeSave';
export { copyOcrText } from './data/copyOcrText';

/** Composition only. Bootstrap owns the migrated database and its lifetime. */
export function createLibraryModule(input: { database: SqlDatabase; writes: WriteCoordinator; files: PrivateImageFiles; now: () => number; ids:IdGenerator; telemetry?: Telemetry }) {
  const repository = new SqliteLibrary(input.database,input.writes);
  const images = createPrivateImageStore(input.files);
  const save = new SaveDocument(repository,images,input.now);
  const subjects=new SqliteSubjects(input.database,input.writes,input.ids,input.now,repository.publish.bind(repository));
  const ocrWork=new SqliteOcrWork(input.database,input.writes,input.ids,input.now,repository.publish.bind(repository));
  const management = new SqliteDocumentManagement(repository, input.now, (key, referenced) => input.files.collectStored(key, referenced));
  return {
    management,
    importer: new SqliteSubjectImporter(input.database,input.writes,input.ids,input.now,repository.publish.bind(repository)),
    subjects: { create:subjects.create.bind(subjects),rename:subjects.rename.bind(subjects),delete:subjects.delete.bind(subjects) },
    subjectQueries: { get:subjects.get.bind(subjects) },
    ocrWork,
    ocrChanges: { subscribe:ocrWork.subscribe.bind(ocrWork) },
    commands: {
      save: async (...args: Parameters<typeof save.execute>) => {
        const execution = await save.executeWithDisposition(...args);
        if (execution.disposition === 'created' && execution.result.ok) ocrWork.saved(execution.result.value.document.id);
        return observeSave(execution, input.telemetry);
      },
      async getSaveOutcome(id: string): Promise<Result<'absent' | 'saved' | 'deleted', LibraryError>> {
        if (!isUuid(id)) return err({ code: 'Validation', field: 'id' });
        try { return ok((await repository.receipt(id))?.disposition ?? 'absent'); }
        catch { return err({ code: 'DatabaseUnavailable' }); }
      },
    },
    queries: {
      get: repository.get.bind(repository), list: repository.list.bind(repository), search: repository.search.bind(repository),
      subjects: repository.subjects.bind(repository), uncategorizedCount: repository.uncategorizedCount.bind(repository),
    },
    subscribe: repository.subscribe.bind(repository),
  };
}
