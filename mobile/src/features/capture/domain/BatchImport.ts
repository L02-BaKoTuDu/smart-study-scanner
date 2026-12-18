import { isUuid, type IdGenerator } from '../../../core/contracts/ids';
import type { DocumentCommands, LibraryError, SaveInput } from '../../library';
import { batchFinished, batchTitle, MAX_BATCH_IMAGES, normalizedBatchTitle, type BatchItem, type BatchManifest, type BatchMedia, type BatchStore } from './BatchManifest';

export type BatchSnapshot = {
  readonly manifest: BatchManifest | null;
  readonly loaded: boolean;
  readonly busy: boolean;
  readonly error: string | null;
};

/** One serial import per application graph. Library receipts remain the authority for commits. */
export class BatchImport {
  private state: BatchSnapshot = { manifest: null, loaded: false, busy: false, error: null };
  private readonly listeners = new Set<() => void>();
  private running: Promise<void> | null = null;
  private stopRequested = false;
  private originSubject: string | null = null;
  private disposed = false;

  constructor(private readonly store: BatchStore, private readonly media: BatchMedia,
    private readonly commands: DocumentCommands, private readonly ids: IdGenerator) {}

  readonly getSnapshot = () => this.state;
  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };

  private update(patch: Partial<BatchSnapshot>) {
    this.state = { ...this.state, ...patch };
    if (!this.disposed) for (const listener of this.listeners) listener();
  }

  private run(work: () => Promise<void>): Promise<void> {
    if (this.disposed) return Promise.resolve();
    if (this.running || this.state.busy) return this.running ?? Promise.resolve();
    this.stopRequested = false;
    this.update({ busy: true, error: null });
    this.running = (async () => {
      try { await work(); }
      catch { this.update({ loaded: false, error: 'Could not confirm batch state. Reload before continuing.' }); }
      finally { this.running = null; this.update({ busy: false }); }
    })();
    return this.running;
  }

  private sweep() {
    const retain = new Set(this.state.manifest?.items
      .filter(item => item.status === 'pending' || item.status === 'failed').map(item => item.image.key));
    try { this.media.collectBatchDrafts(retain); } catch { /* Retry after another successful load or write. */ }
  }

  private async persist(manifest: BatchManifest | null) {
    await this.store.write(manifest);
    this.update({ manifest });
    this.sweep();
  }

  open(subjectId: string | null) {
    return this.run(async () => {
      this.originSubject = isUuid(subjectId) ? subjectId : null;
      const manifest = await this.store.read();
      this.update({ manifest, loaded: true });
      this.sweep();
      if (manifest?.phase === 'confirmed') await this.reconcile();
    });
  }

  private get review() {
    return this.state.loaded && this.state.manifest?.phase === 'review' ? this.state.manifest : null;
  }

  pick() {
    if (!this.state.loaded || (this.state.manifest && !this.review)) return Promise.resolve();
    return this.run(async () => {
      const existing = this.review;
      const remaining = MAX_BATCH_IMAGES - (existing?.items.length ?? 0);
      if (remaining <= 0) return;
      const selection = await this.media.pickBatch(remaining);
      if (selection.images.length) {
        const items = selection.images.map(image => ({
          id: this.ids.next(), image, title: '', status: 'pending' as const, error: null,
        }));
        await this.persist({
          id: existing?.id ?? this.ids.next(),
          phase: 'review',
          baseTitle: existing?.baseTitle ?? '',
          subjectId: existing ? existing.subjectId : this.originSubject,
          items: [...(existing?.items ?? []), ...items],
        });
      }
      if (selection.error || selection.selected > selection.images.length) {
        const reason = selection.error === 'StorageFull' ? 'Storage is full.' : 'Some photos could not be prepared.';
        this.update({ error: `${reason} Prepared ${selection.images.length} of ${selection.selected} selected photos. Add remaining photos when ready.` });
      }
    });
  }

  move(id: string, offset: -1 | 1) {
    const manifest = this.review;
    if (!manifest) return Promise.resolve();
    const index = manifest.items.findIndex(item => item.id === id);
    const target = index + offset;
    if (index < 0 || target < 0 || target >= manifest.items.length) return Promise.resolve();
    return this.run(async () => {
      const items = [...manifest.items];
      [items[index], items[target]] = [items[target], items[index]];
      await this.persist({ ...manifest, items });
    });
  }

  remove(id: string) {
    const manifest = this.review;
    if (!manifest) return Promise.resolve();
    return this.run(async () => {
      const items = manifest.items.filter(item => item.id !== id);
      await this.persist(items.length ? { ...manifest, items } : null);
    });
  }

  confirm(baseTitle: string, subjectId: string | null) {
    const manifest = this.review;
    if (!manifest) return Promise.resolve();
    const title = normalizedBatchTitle(baseTitle, manifest.items.length);
    if (!title || (subjectId !== null && !isUuid(subjectId))) {
      this.update({ error: 'Enter a base title that fits with its number and choose a valid subject.' });
      return Promise.resolve();
    }
    return this.run(async () => {
      await this.persist({ ...manifest, phase: 'confirmed', baseTitle: title, subjectId,
        items: manifest.items.map((item, index) => ({ ...item, title: batchTitle(title, index) })) });
      await this.importRemaining();
    });
  }

  retry() {
    if (!this.state.loaded || this.state.manifest?.phase !== 'confirmed') return Promise.resolve();
    return this.run(() => this.importRemaining());
  }

  private async mark(id: string, status: BatchItem['status'], error: BatchItem['error'] = null) {
    const manifest = this.state.manifest;
    if (!manifest) return;
    await this.persist({ ...manifest, items: manifest.items.map(item => item.id === id ? { ...item, status, error } : item) });
  }

  private async receipt(id: string) {
    try {
      const result = await this.commands.getSaveOutcome(id);
      return result.ok ? result.value : 'unknown' as const;
    } catch { return 'unknown' as const; }
  }

  private async reconcile() {
    for (const item of this.state.manifest?.items ?? []) {
      if (item.status === 'discarded' || item.status === 'deleted') continue;
      const receipt = await this.receipt(item.id);
      if (receipt === 'saved' && item.status !== 'saved') await this.mark(item.id, 'saved');
      if (receipt === 'deleted') await this.mark(item.id, 'deleted');
    }
  }

  private async importRemaining() {
    await this.reconcile();
    for (const item of this.state.manifest?.items ?? []) {
      if (this.stopRequested || this.disposed) break;
      if (item.status !== 'pending' && item.status !== 'failed') continue;
      const receipt = await this.receipt(item.id);
      if (receipt === 'saved' || receipt === 'deleted') {
        await this.mark(item.id, receipt);
        continue;
      }
      if (receipt === 'unknown') {
        await this.mark(item.id, 'failed', 'DatabaseUnavailable');
        break;
      }
      const input: SaveInput = { id: item.id, image: item.image, title: item.title,
        subjectId: this.state.manifest!.subjectId, source: 'gallery' };
      let failure: LibraryError['code'] | null = 'DatabaseUnavailable';
      try {
        const result = await this.commands.save(input);
        failure = result.ok ? null : result.error.code;
      } catch { /* A thrown acknowledgement may still have committed. */ }
      if (failure === null) { await this.mark(item.id, 'saved'); continue; }
      const outcome = await this.receipt(item.id);
      if (outcome === 'saved' || outcome === 'deleted') {
        await this.mark(item.id, outcome);
        continue;
      }
      const code = outcome === 'unknown' ? 'DatabaseUnavailable' : failure;
      await this.mark(item.id, 'failed', code);
      if (code === 'StorageFull' || code === 'DatabaseUnavailable') break;
    }
  }

  replaceMissing(id: string) {
    const manifest = this.state.manifest;
    if (!this.state.loaded || manifest?.phase !== 'confirmed' ||
      !manifest.items.some(item => item.id === id && item.status === 'failed' && item.error === 'FileUnavailable')) return Promise.resolve();
    return this.run(async () => {
      const receipt = await this.receipt(id);
      if (receipt === 'saved' || receipt === 'deleted') { await this.mark(id, receipt); return; }
      if (receipt !== 'absent') { this.update({ error: 'Could not confirm the save outcome. Reload and retry.' }); return; }
      const selection = await this.media.pickBatch(1);
      const image = selection.images[0];
      if (!image) {
        if (selection.error) this.update({ error: 'Could not prepare the replacement photo.' });
        return;
      }
      await this.persist({ ...manifest, items: manifest.items.map(item =>
        item.id === id ? { ...item, image, status: 'pending', error: null } : item) });
    });
  }

  async cancel() {
    if (this.running) {
      this.stopRequested = true;
      await this.running;
    }
    if (!this.state.loaded || !this.state.manifest) return;
    await this.run(async () => {
      const manifest = this.state.manifest!;
      if (manifest.phase === 'review') { await this.persist(null); return; }
      await this.reconcile();
      const current = this.state.manifest!;
      for (const item of current.items) {
        if ((item.status === 'pending' || item.status === 'failed') && await this.receipt(item.id) !== 'absent') {
          this.update({ error: 'Could not confirm all save outcomes. Reload before discarding drafts.' });
          return;
        }
      }
      await this.persist({ ...current, phase: 'cancelled', items: current.items.map(item =>
        item.status === 'pending' || item.status === 'failed' ? { ...item, status: 'discarded', error: null } : item) });
    });
  }

  finish() {
    if (!this.state.loaded || !this.state.manifest || !batchFinished(this.state.manifest)) return Promise.resolve();
    return this.run(() => this.persist(null));
  }

  collectIdle() {
    if (this.state.loaded && !this.state.busy && !this.disposed) this.sweep();
  }

  async dispose() {
    this.disposed = true;
    this.stopRequested = true;
    await this.running;
    this.listeners.clear();
  }
}
