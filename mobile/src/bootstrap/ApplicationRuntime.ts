export interface DisposableGraph { dispose(): Promise<void> }
export type StartupState<T> = { readonly kind: 'loading' } | { readonly kind: 'error' } | { readonly kind: 'ready'; readonly graph: T };

/** Owned by one root mount. An effect replay reacquires before deferred disposal. */
export class ApplicationRuntime<T extends DisposableGraph> {
  private state: StartupState<T> = Object.freeze({ kind:'loading' });
  private readonly listeners = new Set<() => void>();
  private owners=0;
  private closeToken=0;
  private closed=false;
  private pending: Promise<void> | null=null;
  private graph: T | undefined;
  constructor(private readonly create: () => Promise<T>) {}
  getSnapshot=() => this.state;
  subscribe=(listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private update(state: StartupState<T>) {
    this.state=Object.freeze(state);
    for (const listener of [...this.listeners]) { try { listener(); } catch { /* One view cannot block the graph. */ } }
  }
  acquire() {
    if (this.closed) throw new Error('Application scope disposed');
    this.owners++; this.closeToken++;
    if (!this.graph && !this.pending && this.state.kind!=='error') this.start();
    let released=false;
    return () => {
      if (released) return; released=true; this.owners--;
      const token=++this.closeToken;
      queueMicrotask(() => { if (!this.owners && this.closeToken===token) void this.close(); });
    };
  }
  retry=() => { if (!this.closed && this.owners && this.state.kind==='error' && !this.pending) this.start(); };
  private start() {
    this.update({ kind:'loading' });
    this.pending=(async () => {
      try { this.graph=await this.create(); if (!this.closed) this.update({ kind:'ready',graph:this.graph }); }
      catch { if (!this.closed) this.update({ kind:'error' }); }
    })().finally(() => { this.pending=null; });
  }
  private async close() {
    if (this.closed) return;
    this.closed=true;
    this.listeners.clear();
    await this.pending;
    try { await this.graph?.dispose(); } catch { /* Closing cannot trigger telemetry/uncaught rejection. */ }
    this.graph=undefined;
  }
}
