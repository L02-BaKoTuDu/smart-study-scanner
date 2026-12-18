import { isUuid } from '../../../core/contracts/ids';
import { isImageRef, type DraftImageRef } from '../../../core/contracts/images';
import type { CaptureError } from './CaptureMedia';
import type { LibraryError } from '../../library';

export const MAX_BATCH_IMAGES = 20;
export type BatchItemStatus = 'pending' | 'failed' | 'saved' | 'deleted' | 'discarded';
export type BatchItem = {
  readonly id: string;
  readonly image: DraftImageRef;
  readonly title: string;
  readonly status: BatchItemStatus;
  readonly error: LibraryError['code'] | null;
};
export type BatchManifest = {
  readonly id: string;
  readonly phase: 'review' | 'confirmed' | 'cancelled';
  readonly baseTitle: string;
  readonly subjectId: string | null;
  readonly items: readonly BatchItem[];
};
export interface BatchStore {
  read(): Promise<BatchManifest | null>;
  write(manifest: BatchManifest | null): Promise<void>;
}
export interface BatchMedia {
  pickBatch(limit: number): Promise<{ images: readonly DraftImageRef[]; selected: number; error: CaptureError['code'] | null }>;
  collectBatchDrafts(retain: ReadonlySet<string>): void;
}
export function batchTitle(base: string, index: number) {
  return `${base} ${index + 1}`;
}
export function normalizedBatchTitle(raw: string, count: number): string | null {
  const title = raw.normalize('NFC').trim();
  return title && !title.includes('\0') && [...batchTitle(title, count - 1)].length <= 200 ? title : null;
}
export function batchFinished(manifest: BatchManifest) {
  return manifest.phase === 'cancelled' || (manifest.phase === 'confirmed' &&
    manifest.items.every(item => item.status === 'saved' || item.status === 'deleted' || item.status === 'discarded'));
}
const itemStatuses = ['pending', 'failed', 'saved', 'deleted', 'discarded'];
const errors = ['Validation', 'DuplicateSubject', 'NotFound', 'AlreadyDeleted', 'Conflict', 'StorageFull', 'FileUnavailable', 'DatabaseUnavailable'];

/** Reject malformed persistence instead of discarding or replaying unknown data. */
export function isBatchManifest(value: unknown): value is BatchManifest {
  if (!value || typeof value !== 'object') return false;
  const batch = value as BatchManifest;
  if (!isUuid(batch.id) || !['review', 'confirmed', 'cancelled'].includes(batch.phase) ||
    typeof batch.baseTitle !== 'string' || (batch.subjectId !== null && !isUuid(batch.subjectId)) ||
    !Array.isArray(batch.items) || batch.items.length < 1 || batch.items.length > MAX_BATCH_IMAGES) return false;
  const ids = new Set<string>(), keys = new Set<string>();
  for (const [index, item] of batch.items.entries()) {
    if (!item || !isUuid(item.id) || ids.has(item.id) || !isImageRef(item.image, 'draft') ||
      !item.image.key.startsWith('batch_') || !isUuid(item.image.key.slice(6)) || keys.has(item.image.key) ||
      typeof item.title !== 'string' || !itemStatuses.includes(item.status) ||
      (item.error !== null && !errors.includes(item.error))) return false;
    if (batch.phase === 'review' && (item.title !== '' || item.status !== 'pending')) return false;
    if (batch.phase === 'confirmed' && (normalizedBatchTitle(batch.baseTitle, batch.items.length) !== batch.baseTitle ||
      item.title !== batchTitle(batch.baseTitle, index) || item.status === 'discarded')) return false;
    if (batch.phase === 'cancelled' && !['saved', 'deleted', 'discarded'].includes(item.status)) return false;
    ids.add(item.id);
    keys.add(item.image.key);
  }
  return true;
}
