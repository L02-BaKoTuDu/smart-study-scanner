import { Directory, File, FileMode, Paths } from 'expo-file-system';
import { Image } from 'react-native';
import { isUuid, type IdGenerator } from '../../contracts/ids';
import { isImageRef, type DraftImageRef, type ImageInfo, type StoredImageRef } from '../../contracts/images';

export class ImageFileFailure extends Error {
  constructor(readonly code: 'InvalidImage' | 'FileUnavailable' | 'StorageFull' | 'Busy') { super(code); }
}
export function safeFileFailure(error: unknown): ImageFileFailure {
  if (error instanceof ImageFileFailure) return error;
  const message = error instanceof Error ? error.message : '';
  return new ImageFileFailure(/ENOSPC|no space left|disk.*full|storage.*full/i.test(message) ? 'StorageFull' : 'FileUnavailable');
}
type ImageRef = DraftImageRef | StoredImageRef;
export type ImageLease = { readonly uri: string; readonly release: () => void };
export type PromotedImage = { readonly image: StoredImageRef; readonly bytes: number; readonly release: () => void };

/** Only this adapter maps opaque keys to files. No Gallery/source deletion exists. */
export class PrivateImageFiles {
  private readonly drafts: Directory;
  private readonly images: Directory;
  private readonly readers = new Map<string, number>();
  private readonly active = new Set<string>();
  private readonly parts = new Set<string>();
  private readonly storedReleaseListeners = new Set<() => void>();
  constructor(private readonly ids: IdGenerator, root = 'scanner', private readonly decode = (uri: string) => Image.getSize(uri)) {
    if (root !== 'scanner' && !/^verification-[a-z0-9-]{1,60}$/.test(root)) throw new ImageFileFailure('InvalidImage');
    try {
      this.drafts = new Directory(Paths.document, root, 'drafts');
      this.images = new Directory(Paths.document, root, 'images');
      this.drafts.create({ intermediates: true, idempotent: true });
      this.images.create({ intermediates: true, idempotent: true });
    } catch (error) { throw safeFileFailure(error); }
  }
  private token(ref: ImageRef) { return `${ref.kind}:${ref.key}`; }
  private file(ref: ImageRef): File {
    if (!isImageRef(ref, 'draft') && !isImageRef(ref, 'stored')) throw new ImageFileFailure('InvalidImage');
    return new File(ref.kind === 'draft' ? this.drafts : this.images, `${ref.key}.${ref.mimeType === 'image/png' ? 'png' : 'jpg'}`);
  }
  private hold(ref: ImageRef) {
    const token = this.token(ref);
    this.readers.set(token, (this.readers.get(token) ?? 0) + 1);
    let released = false;
    return () => {
      if (released) return;
      released = true;
      const count = (this.readers.get(token) ?? 1) - 1;
      if (count) this.readers.set(token, count);
      else {
        this.readers.delete(token);
        if (ref.kind === 'stored') for (const listener of this.storedReleaseListeners) {
          try { listener(); } catch { /* Release must complete even if an observer fails. */ }
        }
      }
    };
  }
  private busy(ref: ImageRef) { const key = this.token(ref); return this.active.has(key) || this.readers.has(key); }
  private uuid() { const id = this.ids.next(); if (!isUuid(id)) throw new ImageFileFailure('InvalidImage'); return id; }
  private async validate(file: File, info: ImageInfo) {
    if (!file.exists || file.size <= 0) throw new ImageFileFailure('FileUnavailable');
    const handle = file.open(FileMode.ReadOnly);
    let header: Uint8Array;
    try { header = await handle.readBytes(12); } finally { handle.close(); }
    const png = [137, 80, 78, 71, 13, 10, 26, 10].every((byte, index) => header[index] === byte);
    const jpeg = header[0] === 255 && header[1] === 216 && header[2] === 255;
    if (!(info.mimeType === 'image/png' ? png : jpeg)) throw new ImageFileFailure('InvalidImage');
    const size = await this.decode(file.uri);
    if (size.width !== info.width || size.height !== info.height) throw new ImageFileFailure('InvalidImage');
  }
  private async copyFinal(source: File, destination: File, info: ImageInfo) {
    const part = new File(destination.parentDirectory, `${this.uuid()}.part`);
    const partUri = part.uri;
    this.parts.add(partUri);
    try {
      await source.copy(part, { overwrite: false });
      await this.validate(part, info);
      await part.move(destination, { overwrite: false });
      if (!destination.exists || destination.size <= 0) throw new ImageFileFailure('FileUnavailable');
    } catch (error) {
      // move() changes part.uri; never remove the final on an ambiguous failure.
      try { const temporary = new File(partUri); if (temporary.exists) temporary.delete(); } catch { /* Bounded cleanup can retry. */ }
      throw safeFileFailure(error);
    } finally { this.parts.delete(partUri); }
  }
  async stage(uri: string, info: ImageInfo): Promise<DraftImageRef> {
    if (!/^(file:\/\/\/|content:\/\/)/.test(uri)) throw new ImageFileFailure('InvalidImage');
    const ref: DraftImageRef = { ...info, kind: 'draft', key: this.uuid() };
    const target = this.file(ref);
    try { await this.copyFinal(new File(uri), target, info); return Object.freeze(ref); }
    catch (error) { throw safeFileFailure(error); }
  }
  async promote(draft: DraftImageRef, id: string, revision: number): Promise<PromotedImage> {
    if (!isImageRef(draft, 'draft') || !isUuid(id) || !Number.isSafeInteger(revision) || revision < 1) throw new ImageFileFailure('InvalidImage');
    const image: StoredImageRef = { kind: 'stored', key: `${id}_${revision}_${draft.key}`, width: draft.width, height: draft.height, mimeType: draft.mimeType };
    const destination = this.file(image);
    if (this.active.has(this.token(image)) || this.active.has(this.token(draft))) throw new ImageFileFailure('Busy');
    this.active.add(this.token(image)); this.active.add(this.token(draft));
    try {
      if (destination.exists) await this.validate(destination, image);
      else await this.copyFinal(this.file(draft), destination, image);
      return { image: Object.freeze(image), bytes: destination.size, release: this.hold(image) };
    } catch (error) { throw safeFileFailure(error); }
    finally { this.active.delete(this.token(image)); this.active.delete(this.token(draft)); }
  }
  async lease(ref: ImageRef): Promise<ImageLease> {
    const file = this.file(ref);
    const release = this.hold(ref);
    try { await this.validate(file, ref); return { uri: file.uri, release }; }
    catch (error) { release(); throw safeFileFailure(error); }
  }
  discardDraft(ref: DraftImageRef): boolean {
    if (!isImageRef(ref, 'draft')) throw new ImageFileFailure('InvalidImage');
    const file = this.file(ref);
    if (this.busy(ref)) return false;
    try { if (file.exists) file.delete(); return true; } catch (error) { throw safeFileFailure(error); }
  }
  async removeStored(ref: StoredImageRef, referenced: () => Promise<boolean>): Promise<boolean> {
    if (!isImageRef(ref, 'stored')) throw new ImageFileFailure('InvalidImage');
    const file = this.file(ref);
    if (this.busy(ref) || await referenced() || this.busy(ref)) return false;
    try { if (file.exists) file.delete(); return true; } catch (error) { throw safeFileFailure(error); }
  }
  onStoredRelease(listener: () => void): () => void {
    this.storedReleaseListeners.add(listener);
    return () => { this.storedReleaseListeners.delete(listener); };
  }
  /** Collected keys come from a durable intent, after the row and its MIME are gone. */
  async collectStored(key: string, referenced: () => Promise<boolean>): Promise<boolean> {
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}$/.test(key)) throw new ImageFileFailure('InvalidImage');
    const token = `stored:${key}`;
    const busy = () => this.active.has(token) || this.readers.has(token);
    if (busy() || await referenced() || busy()) return false;
    try {
      for (const extension of ['jpg', 'png']) {
        const file = new File(this.images, `${key}.${extension}`);
        if (file.exists) file.delete();
      }
      return true;
    } catch (error) { throw safeFileFailure(error); }
  }
  cleanupParts(before: number, limit = 20): number {
    if (!Number.isSafeInteger(before) || before < 0 || !Number.isSafeInteger(limit) || limit < 1 || limit > 100) throw new ImageFileFailure('InvalidImage');
    try {
      let removed = 0;
      for (const directory of [this.drafts, this.images]) {
        for (const entry of directory.list()) {
          if (removed === limit) return removed;
          if (!(entry instanceof File) || !/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,127}\.part$/.test(entry.name) || this.parts.has(entry.uri)) continue;
          const modified = entry.info().modificationTime;
          if (modified !== undefined && modified < before) { entry.delete(); removed += 1; }
        }
      }
      return removed;
    } catch (error) { throw safeFileFailure(error); }
  }
}
