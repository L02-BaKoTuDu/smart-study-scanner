import type { Telemetry, SaveErrorCode } from '../../../core/contracts/telemetry';
import type { SaveExecution } from '../domain/SaveDocument';
import type { LibraryError } from '../domain/ocrWork';

function failureCode(error: LibraryError): SaveErrorCode | null {
  switch (error.code) {
    case 'StorageFull': return 'storage_full';
    case 'FileUnavailable': return 'image_unreadable';
    case 'DatabaseUnavailable': return 'database_unavailable';
    default: return null;
  }
}
/** Application observation cannot change a durable business result. */
export function observeSave(execution: SaveExecution, telemetry?: Telemetry) {
  try {
    if (execution.disposition === 'created' && execution.result.ok) {
      telemetry?.emit({ name: 'document.saved', attributes: { source: execution.result.value.document.source } });
    } else if (execution.disposition === 'not_committed' && !execution.result.ok) {
      const code = failureCode(execution.result.error);
      if (code) telemetry?.emit({ name: 'document.save_failed', attributes: { error_code: code } });
    }
  } catch { /* Never expose SDK causes or change Save. */ }
  return execution.result;
}
