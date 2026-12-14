import type { DraftImageRef } from '../../../core/contracts/images';
import { isImageRef } from '../../../core/contracts/images';
import type { DocumentCommands, LibraryError, SaveInput } from '../../library';
import type { CaptureMedia, ImageTransform } from './CaptureMedia';
import { validCrop } from './CaptureMedia';

export type CaptureState = {
  readonly image: DraftImageRef | null;
  readonly source: 'gallery' | 'camera';
  readonly capturedAt?: number;
  readonly title: string;
  readonly subjectId: string | null;
  readonly busy: boolean;
  readonly uncertain: boolean;
  readonly savedId: string | null;
  readonly error: string | null;
};
function saveError(error: LibraryError) {
  switch (error.code) {
    case 'Validation': return error.field === 'title' ? 'Enter a title of 1–200 characters.' : error.field === 'subject' ? 'This subject is unavailable. Choose another subject.' : 'Check the document details.';
    case 'StorageFull': return 'Storage is full. Free some space and retry Save.';
    case 'FileUnavailable': return 'The image could not be saved. Your draft is kept; retry Save.';
    case 'AlreadyDeleted': return 'This save was deleted. Close this draft and start again.';
    default: return 'Could not confirm Save. Your draft is kept; retry Save.';
  }
}

/** Scoped edit lifetime; no URI, telemetry, persistence client or global lookup. */
export class CaptureSession {
  private state: CaptureState;
  private readonly listeners = new Set<() => void>();
  private frozen: SaveInput | null = null;
  private disposed = false;
  private pending: Promise<void> = Promise.resolve();
  private readonly retired = new Map<string,DraftImageRef>();
  constructor(private readonly id: string, subjectId: string | null, private readonly media: CaptureMedia,
    private readonly commands: DocumentCommands, private readonly now: () => number) {
    this.state = Object.freeze({ image: null, source: 'gallery', title: '', subjectId, busy: false, uncertain: false, savedId: null, error: null });
  }
  readonly getSnapshot = () => this.state;
  readonly subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private update(patch: Partial<CaptureState>) {
    this.state = Object.freeze({ ...this.state, ...patch });
    if (!this.disposed) for (const listener of this.listeners) listener();
  }
  private get editable() { return !this.disposed && !this.state.busy && !this.state.uncertain && !this.state.savedId; }
  setTitle(title: string) { if (this.editable) { this.frozen = null; this.update({ title }); } }
  setSubject(subjectId: string | null) { if (this.editable) { this.frozen = null; this.update({ subjectId }); } }
  suggestedTitle() { return `Study notes ${new Date(this.state.capturedAt ?? this.now()).toLocaleDateString()}`; }
  private accept(image: DraftImageRef, source: 'gallery' | 'camera', capturedAt?: number) {
    if (this.state.image) this.retired.set(this.state.image.key, this.state.image);
    this.frozen = null;
    this.update({ image, source, capturedAt, error: null });
  }
  private run(work: () => Promise<void>) {
    if (this.disposed || this.state.busy || this.state.savedId) return this.pending;
    this.update({ busy: true, error: null });
    this.pending = (async () => {
      try { await work(); } catch { this.update({ error: 'Image operation failed. Your previous draft is kept.' }); }
      finally { this.update({ busy: false }); await this.cleanup(); }
    })();
    return this.pending;
  }
  pickGallery() {
    if (!this.editable) return this.pending;
    return this.run(async () => {
      const result = await this.media.pickGallery();
      if (!result.ok) { this.update({ error: result.error.code === 'StorageFull' ? 'Storage is full. Free some space and try again.' : 'Could not open this image. Choose another photo.' }); return; }
      if (result.value) this.accept(result.value, 'gallery');
    });
  }
  /** Camera adapter supplies only an already normalized private draft. */
  acceptCamera(acquire: () => Promise<Awaited<ReturnType<CaptureMedia['transform']>>>) {
    if (!this.editable) return this.pending;
    return this.run(async () => {
      const result = await acquire();
      if (result.ok) this.accept(result.value, 'camera', this.now());
      else this.update({ error: result.error.code === 'StorageFull' ? 'Storage is full. Your previous draft is kept.' : 'Could not capture this image. Try again or choose a photo.' });
    });
  }
  transform(action: ImageTransform) {
    const image = this.state.image;
    if (!this.editable || !image) return this.pending;
    if (action.kind === 'crop' && !validCrop(image, action.rect)) { this.update({ error: 'Choose a crop inside the image.' }); return this.pending; }
    return this.run(async () => {
      const result = await this.media.transform(image, action);
      if (result.ok) this.accept(result.value, this.state.source, this.state.capturedAt);
      else this.update({ error: result.error.code === 'StorageFull' ? 'Storage is full. Your previous draft is kept.' : 'Could not edit the image. Your previous draft is kept.' });
    });
  }
  save() {
    if (this.disposed || this.state.busy || this.state.savedId) return this.pending;
    const image = this.state.image, title = this.state.title.normalize('NFC').trim();
    if (!image || !isImageRef(image, 'draft')) { this.update({ error: 'Choose a photo first.' }); return this.pending; }
    if (!this.frozen && (!title || [...title].length > 200 || title.includes('\0'))) { this.update({ error: 'Enter a title of 1–200 characters.' }); return this.pending; }
    this.frozen ??= Object.freeze({ id: this.id, image, title, subjectId: this.state.subjectId, source: this.state.source, capturedAt: this.state.capturedAt });
    const input = this.frozen;
    return this.run(async () => {
      // Throws are ambiguous too: only a confirmed absent receipt unlocks edits.
      let failure: LibraryError = { code: 'DatabaseUnavailable' };
      try {
        const result = await this.commands.save(input);
        if (result.ok) { this.update({ savedId: result.value.document.id, uncertain: false }); return; }
        failure = result.error;
      } catch { /* Reconcile below; never invent a failed or successful commit. */ }
      try {
        const outcome = await this.commands.getSaveOutcome(input.id);
        if (outcome.ok && outcome.value === 'absent') { this.frozen = null; this.update({ uncertain: false, error: saveError(failure) }); return; }
        if (outcome.ok && outcome.value === 'deleted') { this.update({ uncertain: true, error: saveError({ code: 'AlreadyDeleted' }) }); return; }
      } catch { /* Keep the exact frozen identity for replay. */ }
      this.update({ uncertain: true, error: 'Save outcome is not confirmed. Retry Save to recover it; details are locked to prevent duplicates.' });
    });
  }
  private async cleanup() {
    if (this.disposed && this.state.image) this.retired.set(this.state.image.key, this.state.image);
    for (const [key,image] of this.retired) {
      try { await this.media.discard(image); this.retired.delete(key); } catch { /* The adapter retains leased drafts for a later cleanup. */ }
    }
  }
  async dispose() { this.disposed = true; this.listeners.clear(); await this.pending; await this.cleanup(); }
}
