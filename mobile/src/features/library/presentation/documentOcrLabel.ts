import type { DocumentDetail } from '../domain/documents';

/** Existing persisted outcomes remain visible even when the current engine is unavailable. */
export function documentOcrLabel(state: DocumentDetail['ocrState']) {
  switch (state) {
    case 'completed': return 'OCR completed';
    case 'no_text': return 'No text found';
    case 'failed': return 'OCR failed';
    case 'processing': return 'OCR pending recovery';
    default: return 'OCR unavailable';
  }
}
