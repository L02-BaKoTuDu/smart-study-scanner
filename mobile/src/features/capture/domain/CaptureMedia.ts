import type { DraftImageRef } from '../../../core/contracts/images';
import type { Result } from '../../../core/contracts/result';

export type CaptureError = { readonly code: 'FileUnavailable' | 'StorageFull' | 'InvalidImage' };
export type CropRect = { readonly originX: number; readonly originY: number; readonly width: number; readonly height: number };
export type ImageTransform = { readonly kind: 'rotate' } | { readonly kind: 'crop'; readonly rect: CropRect };
export interface CaptureMedia {
  pickGallery(): Promise<Result<DraftImageRef | null, CaptureError>>;
  transform(image: DraftImageRef, action: ImageTransform): Promise<Result<DraftImageRef, CaptureError>>;
  discard(image: DraftImageRef): Promise<void>;
}
export function validCrop(image: DraftImageRef, rect: CropRect) {
  return [rect.originX,rect.originY,rect.width,rect.height].every(Number.isSafeInteger) &&
    rect.originX >= 0 && rect.originY >= 0 && rect.width > 0 && rect.height > 0 &&
    rect.originX + rect.width <= image.width && rect.originY + rect.height <= image.height;
}
