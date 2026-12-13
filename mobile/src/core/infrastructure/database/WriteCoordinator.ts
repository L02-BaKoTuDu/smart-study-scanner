/** Application lifetime: every writer shares this queue, including migrations. */
export class WriteCoordinator {
  private tail: Promise<unknown> = Promise.resolve();
  run<T>(work: () => Promise<T>): Promise<T> {
    const result = this.tail.then(work);
    this.tail = result.catch(() => undefined);
    return result;
  }
  async idle(): Promise<void> { await this.tail; }
}
