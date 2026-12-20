import type { Telemetry, CatalogErrorCode } from '../../../core/contracts/telemetry';
import type { SubjectImporter } from '../../library';

export function observeCatalogImports(importer: SubjectImporter, telemetry?: Telemetry): SubjectImporter {
  return {async importSubjects(items) {
    const result = await importer.importSubjects(items);
    try {
      if (result.ok && result.value.imported > 0) telemetry?.emit({name:'catalog.import_completed',attributes:{imported_count:result.value.imported}});
      if (!result.ok && !result.error.uncertain) {
        const codes: Record<string,CatalogErrorCode> = {StorageFull:'storage_full',DatabaseUnavailable:'database_unavailable',Conflict:'write_conflict'};
        const code=codes[result.error.code];
        if (code) telemetry?.emit({name:'catalog.import_failed',attributes:{error_code:code}});
      }
    } catch { /* Monitoring cannot change import results. */ }
    return result;
  }};
}
