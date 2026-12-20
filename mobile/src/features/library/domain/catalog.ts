import { subjectName } from './subjects';
import type { LibraryError } from './ocrWork';
import type { Result } from '../../../core/contracts/result';

export const SUBJECT_PROVIDER = 'smart-study-scanner';
export type CatalogSubject = { readonly externalId: string; readonly name: string; readonly code: string; readonly color: string; readonly description: string };
export interface SubjectImporter {
  importSubjects(items: readonly CatalogSubject[]): Promise<Result<{ imported: number; linked: number }, LibraryError & { readonly uncertain?: true }>>;
}
export function validCatalogSubject(item: CatalogSubject) {
  return item && typeof item.externalId === 'string' && /^[a-f0-9]{24}$/i.test(item.externalId) && subjectName(item.name).ok &&
    typeof item.code === 'string' && item.code.length >= 1 && item.code.length <= 20 &&
    typeof item.color === 'string' && /^#[a-f0-9]{6}$/i.test(item.color) &&
    typeof item.description === 'string' && item.description.length <= 500;
}
