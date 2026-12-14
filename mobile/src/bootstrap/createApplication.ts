import { openLibraryDatabase } from '../core/infrastructure/database/openDatabase';
import { WriteCoordinator } from '../core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../core/infrastructure/randomIds';
import { createLibraryModule } from '../features/library/module';
import type { DocumentCommands, LibraryQueries, SubjectCommands, SubjectQueries } from '../features/library';
import type { Telemetry } from '../core/contracts/telemetry';
import { monotonicClock } from '../core/infrastructure/monitoring/monotonicClock';
import type { ReadableImages } from '../shared/ui/ReadableImages';
import { err, ok } from '../core/contracts/result';
import { createOcrModule } from '../features/ocr/module';
import { createCaptureModule } from '../features/capture/module';

export type ApplicationGraph = {
  readonly library: { readonly commands: DocumentCommands; readonly queries: LibraryQueries; readonly subjects:SubjectCommands; readonly subjectQueries:SubjectQueries; readonly subscribe: (listener: () => void) => () => void };
  readonly telemetry: Telemetry;
  readonly monotonic: typeof monotonicClock;
  readonly images: ReadableImages;
  readonly ocr: ReturnType<typeof createOcrModule>;
  readonly capture: ReturnType<typeof createCaptureModule>;
  dispose(): Promise<void>;
};
/** No OCR runner, Catalog fetch or telemetry network prerequisite in startup. */
export async function createApplication(telemetry: Telemetry): Promise<ApplicationGraph> {
  const writes=new WriteCoordinator(), opened=await openLibraryDatabase(writes);
  if (!opened.ok) throw new Error('Library startup unavailable');
  try {
    const files=new PrivateImageFiles(randomIds);
    const library=createLibraryModule({ database:opened.value,writes,files,now:Date.now,ids:randomIds,telemetry });
    const ocr=createOcrModule(),capture=createCaptureModule({ files,commands:library.commands,ids:randomIds,now:Date.now });
    let disposed=false;
    const images: ReadableImages={ async lease(image) { try { const lease=await files.lease(image); return ok({ uri:lease.uri,release:() => { lease.release(); capture.cleanup(); } }); } catch { return err({ code:'FileUnavailable' }); } } };
    return Object.freeze({ library,telemetry,monotonic:monotonicClock,images,ocr,capture,async dispose() {
      if (disposed) return; disposed=true; await capture.dispose(); await writes.idle(); await opened.value.close();
    } });
  } catch { await opened.value.close(); throw new Error('Library startup unavailable'); }
}
