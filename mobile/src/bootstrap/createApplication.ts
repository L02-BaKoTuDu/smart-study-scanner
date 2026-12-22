import { openLibraryDatabase } from '../core/infrastructure/database/openDatabase';
import { WriteCoordinator } from '../core/infrastructure/database/WriteCoordinator';
import { PrivateImageFiles } from '../core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../core/infrastructure/randomIds';
import { copyOcrText, createLibraryModule } from '../features/library/module';
import type { DocumentCommands, DocumentManagement, LibraryQueries, SubjectCommands, SubjectQueries } from '../features/library';
import type { Telemetry } from '../core/contracts/telemetry';
import { monotonicClock } from '../core/infrastructure/monitoring/monotonicClock';
import type { ReadableImages } from '../shared/ui/ReadableImages';
import { err, ok } from '../core/contracts/result';
import { createOcrWorker, createMlKitOcrModule } from '../features/ocr/module';
import type { OcrEngine } from '../features/ocr';
import { applicationDisposer } from './disposeApplication';
import { createCaptureModule } from '../features/capture/module';
import { createSearchModule } from '../features/search/module';
import { createCatalogModule } from '../features/remote-catalog/module';
import { AppState } from 'react-native';

type LibraryModule = ReturnType<typeof createLibraryModule>;
export type OcrRetry = LibraryModule['ocrWork']['requeue'];
export type ApplicationGraph = {
  readonly library: {
    readonly commands: DocumentCommands; readonly queries: LibraryQueries; readonly management: DocumentManagement;
    readonly subjects: SubjectCommands; readonly subjectQueries: SubjectQueries;
    readonly subscribe: (listener: () => void) => () => void;
  };
  readonly catalog: ReturnType<typeof createCatalogModule>;
  readonly search: ReturnType<typeof createSearchModule>;
  readonly telemetry: Telemetry;
  readonly monotonic: typeof monotonicClock;
  readonly images: ReadableImages;
  readonly copyText: typeof copyOcrText;
  readonly ocr: { readonly engine: OcrEngine };
  /** Explicit user Retry for one document; injected into Preview by the shell. */
  readonly retryOcr: OcrRetry;
  readonly capture: ReturnType<typeof createCaptureModule>;
  dispose(): Promise<void>;
}
/** No Catalog fetch or telemetry network prerequisite in startup. */
export async function createApplication(telemetry: Telemetry): Promise<ApplicationGraph> {
  const writes=new WriteCoordinator(), opened=await openLibraryDatabase(writes);
  if (!opened.ok) throw new Error('Library startup unavailable');
  let stopWorker: (() => Promise<void>) | undefined;
  let stopLifecycle: (() => void) | undefined;
  let stopCapture: (() => Promise<void>) | undefined;
  let stopEngine: (() => Promise<void>) | undefined;
  try {
    const files=new PrivateImageFiles(randomIds);
    const library=createLibraryModule({ database:opened.value,writes,files,now:Date.now,ids:randomIds,telemetry });
    // Use the same graph-owned reader: native recognition keeps its stored-image
    // lease until it settles; deletion/GC cannot remove the active input.
    const ocr=createMlKitOcrModule(files);
    stopEngine=() => ocr.dispose();
    const capture=createCaptureModule({ files,commands:library.commands,ids:randomIds,now:Date.now,database:opened.value,writes });
    stopCapture = () => capture.dispose();
    await capture.batch.open(null);
    const catalog=createCatalogModule({baseUrl:process.env.EXPO_PUBLIC_API_BASE_URL || 'https://smart-study-scanner.onrender.com',importer:library.importer,telemetry});
    const search=createSearchModule({ queries:library.queries, subjectQueries:library.subjectQueries });
    // One owner per graph; a new process gets a new owner so older claims are recoverable.
    const worker=createOcrWorker({ engine:ocr.engine, work:library.ocrWork, changes:library.ocrChanges, owner:randomIds.next(), telemetry });
    stopWorker=() => worker.runner.stop();
    // Backgrounding pauses new claims; an in-flight task may still settle while the process lives.
    const collect = () => library.management.requestCollection();
    const lifecycle=AppState.addEventListener('change', state => {
      if (state==='active') { worker.runner.resume(); collect(); } else worker.runner.pause();
    });
    const unsubscribeGc = files.onStoredRelease(collect);
    stopLifecycle = () => { lifecycle.remove(); unsubscribeGc(); };
    await worker.runner.start({ initiallyActive: AppState.currentState==='active' || AppState.currentState===null });
    collect();
    const dispose=applicationDisposer([
      () => stopLifecycle?.(), () => worker.runner.stop(), () => ocr.dispose(),
      () => capture.dispose(), () => library.management.collect(), () => writes.idle(), () => opened.value.close(),
    ]);
    const images: ReadableImages={ async lease(image) { try { const lease=await files.lease(image); return ok({ uri:lease.uri,release:() => { lease.release(); capture.cleanup(); } }); } catch { return err({ code:'FileUnavailable' }); } } };
    return Object.freeze({ library:{ commands:library.commands, queries:library.queries, management:library.management, subjects:library.subjects,
      subjectQueries:library.subjectQueries, subscribe:library.subscribe },
    catalog, search, telemetry, monotonic:monotonicClock, images, copyText:copyOcrText, ocr, retryOcr:library.ocrWork.requeue.bind(library.ocrWork), capture,
    dispose });
  } catch {
    // Dispose every already-created resource before rethrowing the safe startup failure.
    // The original error is deliberately not attached: its message may contain a private path.
    stopLifecycle?.();
    try { await stopWorker?.(); } catch { /* Keep the original failure. */ }
    try { await stopEngine?.(); } catch { /* Keep the original failure. */ }
    try { await stopCapture?.(); } catch { /* Keep the original failure. */ }
    try { await writes.idle(); } catch { /* Keep the original failure. */ }
    try { await opened.value.close(); } catch { /* Keep the original failure. */ }
    throw new Error('Library startup unavailable');
  }
}
