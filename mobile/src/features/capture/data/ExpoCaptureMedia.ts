import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat, type ImageRef } from 'expo-image-manipulator';
import { File, Paths } from 'expo-file-system';
import { err, ok } from '../../../core/contracts/result';
import type { DraftImageRef } from '../../../core/contracts/images';
import { PrivateImageFiles, safeFileFailure } from '../../../core/infrastructure/files/PrivateImageFiles';
import type { CaptureError, CaptureMedia, ImageTransform } from '../domain/CaptureMedia';
import type { BatchMedia } from '../domain/BatchManifest';
import { validCrop } from '../domain/CaptureMedia';

/** System picker needs neither Camera nor broad media-library permission. */
export class ExpoCaptureMedia implements CaptureMedia, BatchMedia {
  private readonly retired = new Map<string,DraftImageRef>();
  constructor(private readonly files: PrivateImageFiles) {}
  private failureCode(error: unknown): CaptureError['code'] {
    const code = safeFileFailure(error).code;
    return code === 'StorageFull' || code === 'InvalidImage' ? code : 'FileUnavailable';
  }
  private failure(error: unknown) { return err({ code: this.failureCode(error) }); }
  async pickGallery() {
    try {
      const selection = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: false, allowsEditing: false, quality: 1, exif: false, base64: false });
      if (selection.canceled || !selection.assets[0]) return ok(null);
      return await this.normalize(selection.assets[0].uri);
    } catch (error) { return this.failure(error); }
  }
  async pickBatch(limit: number): ReturnType<BatchMedia['pickBatch']> {
    const images: DraftImageRef[] = [];
    let selected = 0;
    try {
      const selection = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsMultipleSelection: true, selectionLimit: limit,
        orderedSelection: true, allowsEditing: false, quality: 1, exif: false, base64: false,
      });
      if (selection.canceled) return { images, selected, error: null };
      selected = selection.assets.length;
      let error: 'StorageFull' | 'InvalidImage' | 'FileUnavailable' | null = null;
      // Decode and stage sequentially. The review screen explicitly confirms order.
      for (const asset of selection.assets.slice(0, limit)) {
        const result = await this.normalize(asset.uri, undefined, 'batch');
        if (result.ok) images.push(result.value);
        else {
          error = result.error.code;
          if (error === 'StorageFull') break;
        }
      }
      return { images, selected, error };
    } catch (error) { return { images, selected, error: this.failureCode(error) }; }
  }
  collectBatchDrafts(retain: ReadonlySet<string>) { this.files.collectBatchDrafts(retain); }
  async importCamera(uri: string) {
    try { return await this.normalize(uri); }
    finally {
      if(uri.startsWith(`${Paths.cache.uri}Camera/`)) {
        try { const file=new File(uri); if(file.exists) file.delete(); } catch { /* Only Camera's owned temporary output. */ }
      }
    }
  }
  private async normalize(uri: string, action?: ImageTransform, purpose: 'single' | 'batch' = 'single') {
    let output: string | undefined, rendered: ImageRef | undefined;
    if (!/^(file:\/\/\/|content:\/\/)/.test(uri)) return err({ code: 'InvalidImage' as const });
    let context: ReturnType<typeof ImageManipulator.manipulate> | undefined;
    try {
      context = ImageManipulator.manipulate(uri);
      if (action?.kind === 'rotate') context.rotate(90);
      if (action?.kind === 'crop') context.crop(action.rect);
      rendered = await context.renderAsync();
      // Lossless upright master; no resizing, EXIF or encoded image in state/logs.
      const result = await rendered.saveAsync({ format: SaveFormat.PNG, base64: false });
      output = result.uri;
      const info = { width: result.width, height: result.height, mimeType: 'image/png' as const };
      const image = purpose === 'batch' ? await this.files.stage(output, info, 'batch') : await this.files.stage(output, info);
      return ok(image);
    } catch (error) { return this.failure(error); }
    finally {
      try { rendered?.release(); } catch { /* Cleanup cannot undo a staged draft. */ }
      try { context?.release(); } catch { /* Native resources also have platform finalizers. */ }
      // Delete only this call's generated cache output, never a selected original.
      if (output && output !== uri && output.startsWith(Paths.cache.uri)) {
        try { const file = new File(output); if (file.exists) file.delete(); } catch { /* Cache is bounded by platform eviction. */ }
      }
    }
  }
  async transform(image: DraftImageRef, action: ImageTransform) {
    if (action.kind === 'crop' && !validCrop(image, action.rect)) return err({ code: 'InvalidImage' as const });
    try {
      const lease = await this.files.lease(image);
      try { return await this.normalize(lease.uri, action); } finally { lease.release(); }
    } catch (error) { return this.failure(error); }
  }
  async discard(image: DraftImageRef) { this.retired.set(image.key, image); this.cleanup(); }
  cleanup() {
    for (const [key,image] of this.retired) {
      try { if (this.files.discardDraft(image)) this.retired.delete(key); } catch { /* Retry when the next lease/session closes. */ }
    }
  }
}
