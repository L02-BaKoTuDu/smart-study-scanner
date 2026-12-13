import { requireNativeModule } from 'expo';
import { isImageRef, type StoredImageRef } from '../../../core/contracts/images';
import { err, ok, type Result } from '../../../core/contracts/result';
import type { ImageLease } from '../../../core/infrastructure/files/PrivateImageFiles';
import type { OcrControl, OcrEngine, OcrEngineError } from '../domain/OcrEngine';

export interface OcrImageReader { lease(image: StoredImageRef): Promise<ImageLease> }
export interface NativeTextRecognizer { recognize(uri: string): Promise<unknown> }
function failure(error: unknown): OcrEngineError {
  const code = error && typeof error === 'object' && 'code' in error ? error.code : undefined;
  if (typeof code !== 'string') return { code: 'RecognitionFailed' };
  if (['UnsupportedInput', 'ERR_UNSUPPORTED_INPUT', 'InvalidImage', 'FileUnavailable'].includes(code)) return { code: 'UnsupportedInput' };
  if (['Unavailable', 'ERR_UNAVAILABLE', 'Busy', 'StorageFull'].includes(code)) return { code: 'Unavailable' };
  return { code: 'RecognitionFailed' };
}

/** Lazy SDK access; one foreground request, bounded input and cooperative cancellation. */
export class GoogleMlKitOcrEngine implements OcrEngine {
  readonly descriptor = Object.freeze({ id: 'google-mlkit-latin', version: '16.0.1' });
  private native: NativeTextRecognizer | undefined;
  private active: Promise<void> | null = null;
  private disposed = false;
  constructor(private readonly images: OcrImageReader,
    private readonly loadNative = () => requireNativeModule<NativeTextRecognizer>('ScannerOcr')) {}

  async recognize(input: { readonly image: StoredImageRef; readonly script: 'latin' }, control: OcrControl): Promise<Result<{ readonly text: string }, OcrEngineError>> {
    if (this.disposed || this.active || control.isCancelled()) return err({ code: 'Unavailable' });
    if (input.script !== 'latin' || !isImageRef(input.image, 'stored') || input.image.width * input.image.height > 16_000_000) return err({ code: 'UnsupportedInput' });
    let complete!: () => void;
    this.active = new Promise<void>((resolve) => { complete = resolve; });
    let lease: ImageLease | undefined;
    try {
      lease = await this.images.lease(input.image);
      if (this.disposed || control.isCancelled()) return err({ code: 'Unavailable' });
      try { this.native ??= this.loadNative(); } catch { return err({ code: 'Unavailable' }); }
      const text = await this.native.recognize(lease.uri);
      if (this.disposed || control.isCancelled()) return err({ code: 'Unavailable' });
      return typeof text === 'string' ? ok({ text }) : err({ code: 'RecognitionFailed' });
    } catch (error) { return err(failure(error)); }
    finally {
      try { lease?.release(); } finally { this.active = null; complete(); }
    }
  }
  async dispose(): Promise<void> {
    this.disposed = true;
    await this.active;
    this.native = undefined;
  }
}
