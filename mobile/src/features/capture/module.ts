import type { IdGenerator } from '../../core/contracts/ids';
import type { PrivateImageFiles } from '../../core/infrastructure/files/PrivateImageFiles';
import type { DocumentCommands } from '../library';
import { CaptureSession } from './domain/CaptureSession';
import { ExpoCaptureMedia } from './data/ExpoCaptureMedia';
import { expoCameraAccess } from './data/ExpoCameraAccess';

export function createCaptureModule(input: { files: PrivateImageFiles; commands: DocumentCommands; ids: IdGenerator; now: () => number }) {
  const media = new ExpoCaptureMedia(input.files);
  const sessions = new Set<CaptureSession>();
  return {
    create(subjectId: string | null) {
      const session = new CaptureSession(input.ids.next(), subjectId, media, input.commands, input.now);
      sessions.add(session);
      return { session, camera: expoCameraAccess, importCamera: media.importCamera.bind(media), async dispose() { await session.dispose(); sessions.delete(session); media.cleanup(); } };
    },
    cleanup: () => media.cleanup(),
    async dispose() { await Promise.all([...sessions].map(session => session.dispose())); sessions.clear(); media.cleanup(); },
  };
}
