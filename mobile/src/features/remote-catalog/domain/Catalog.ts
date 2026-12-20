import type { Result } from '../../../core/contracts/result';
import type { CatalogSubject, SubjectImporter } from '../../library';
export type CatalogError = 'Offline' | 'Timeout' | 'Cancelled' | 'Server' | 'InvalidResponse' | 'Unavailable';
export interface CatalogSource {
  load(signal: AbortSignal): Promise<Result<readonly CatalogSubject[], CatalogError>>;
}
export type CatalogImport = SubjectImporter['importSubjects'];
