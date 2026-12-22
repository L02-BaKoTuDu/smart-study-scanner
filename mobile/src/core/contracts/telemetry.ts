/**
 * Bounded engine classification. `placeholder` identifies historical M6 evidence;
 * it is never counted as real recognition, and `fake` never leaves FakeTelemetry.
 * M7 binds ML Kit through explicit composition without changing event contracts.
 */
export type Engine = 'mlkit_latin' | 'placeholder' | 'fake';
export type SaveErrorCode = 'storage_full' | 'storage_unavailable' | 'database_unavailable' | 'image_unreadable' | 'write_conflict' | 'unexpected';
export type OcrErrorCode = 'engine_unavailable' | 'unsupported_image' | 'image_unreadable' | 'recognition_failed' | 'unexpected';
export type CatalogErrorCode = 'storage_full' | 'storage_unavailable' | 'database_unavailable' | 'write_conflict' | 'unexpected';
export type TelemetryEvent =
  | { readonly name: 'document.saved'; readonly attributes: { readonly source: 'camera' | 'gallery' } }
  | { readonly name: 'document.save_failed'; readonly attributes: { readonly error_code: SaveErrorCode } }
  | { readonly name: 'ocr.started'; readonly attributes: { readonly engine: Engine } }
  | { readonly name: 'ocr.completed'; readonly attributes: { readonly engine: Engine; readonly duration_ms: number; readonly outcome: 'recognized' | 'no_text' } }
  | { readonly name: 'ocr.failed'; readonly attributes: { readonly engine: Engine; readonly duration_ms: number; readonly error_code: OcrErrorCode } }
  | { readonly name: 'ocr.retried' }
  | { readonly name: 'search.performed'; readonly attributes: { readonly duration_ms: number; readonly result_count: number; readonly scope: 'global' | 'subject' } }
  | { readonly name: 'catalog.import_completed'; readonly attributes: { readonly imported_count: number } }
  | { readonly name: 'catalog.import_failed'; readonly attributes: { readonly error_code: CatalogErrorCode } };
/** Application-only, synchronous best effort. Domain operations never import it. */
export interface Telemetry { emit(event: TelemetryEvent): void }
