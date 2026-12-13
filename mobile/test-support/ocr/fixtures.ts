import type { StoredImageRef } from '../../src/core/contracts/images';
import type { OcrClaim } from '../../src/features/library';

export const fixtureOwner = '10000000-0000-4000-8000-000000000001';
export function fixtureImage(key = 'fixture-image-1'): StoredImageRef {
  return { kind: 'stored', key, width: 100, height: 100, mimeType: 'image/png' };
}
export function fixtureClaim(index = 1): OcrClaim {
  return {
    documentId: `20000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
    imageRevision: 1, attemptId: '30000000-0000-4000-8000-000000000001',
    image: fixtureImage(`fixture-image-${index}`),
  };
}
