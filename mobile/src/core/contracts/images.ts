export type ImageInfo = {
  readonly width: number;
  readonly height: number;
  readonly mimeType: 'image/jpeg' | 'image/png';
};
export type DraftImageRef = ImageInfo & { readonly kind: 'draft'; readonly key: string };
export type StoredImageRef = ImageInfo & { readonly kind: 'stored'; readonly key: string };

/** Keys are generated identifiers. Adapters alone map them to app-private paths. */
export function isImageRef<K extends 'draft' | 'stored'>(value: unknown, kind: K): value is ImageInfo & { kind: K; key: string } {
  if (!value || typeof value !== 'object') return false;
  const image = value as Record<string, unknown>;
  return image.kind === kind && typeof image.key === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(image.key) &&
    typeof image.width === 'number' && Number.isSafeInteger(image.width) && image.width > 0 &&
    typeof image.height === 'number' && Number.isSafeInteger(image.height) && image.height > 0 &&
    (image.mimeType === 'image/jpeg' || image.mimeType === 'image/png');
}
