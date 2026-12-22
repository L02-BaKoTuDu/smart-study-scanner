/** Ordered cleanup: stop claims/native work before releasing files and SQLite. */
export function applicationDisposer(steps: readonly (() => void | Promise<void>)[]): () => Promise<void> {
  let pending: Promise<void> | undefined;
  return () => pending ??= (async () => {
    let failed = false;
    for (const step of steps) {
      try { await step(); } catch { failed = true; }
    }
    // Never expose native errors, private paths or SDK causes at this boundary.
    if (failed) throw new Error('Library cleanup unavailable');
  })();
}
