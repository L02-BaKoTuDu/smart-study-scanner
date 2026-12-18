import type { IdGenerator } from '../../core/contracts/ids';
import type { PrivateImageFiles } from '../../core/infrastructure/files/PrivateImageFiles';
import type { DocumentCommands } from '../library';
import { CaptureSession } from './domain/CaptureSession';
import { ExpoCaptureMedia } from './data/ExpoCaptureMedia';
import { expoCameraAccess } from './data/ExpoCameraAccess';
import type { SqlDatabase } from '../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../core/infrastructure/database/WriteCoordinator';
import { SqliteBatchStore } from './data/SqliteBatchStore';
import { BatchImport } from './domain/BatchImport';

export function createCaptureModule(input: { files: PrivateImageFiles; commands: DocumentCommands; ids: IdGenerator; now: () => number; database: SqlDatabase; writes: WriteCoordinator }) {
  const media = new ExpoCaptureMedia(input.files);
  const sessions = new Set<CaptureSession>();
  const batch = new BatchImport(new SqliteBatchStore(input.database, input.writes), media, input.commands, input.ids);
  const unsubscribeBatch = input.files.onBatchDraftRelease(() => batch.collectIdle());
  return {
    batch,
    create(subjectId: string | null) {
      const session = new CaptureSession(input.ids.next(), subjectId, media, input.commands, input.now);
      sessions.add(session);
      return { session, camera: expoCameraAccess, importCamera: media.importCamera.bind(media), async dispose() { await session.dispose(); sessions.delete(session); media.cleanup(); } };
    },
    cleanup: () => media.cleanup(),
    async dispose() { unsubscribeBatch(); await batch.dispose(); await Promise.all([...sessions].map(session => session.dispose())); sessions.clear(); media.cleanup(); },
  };
}
