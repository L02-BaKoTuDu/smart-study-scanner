/** Deterministic native-file double. This is not filesystem/device evidence. */
export const files = new Map<string, Uint8Array>();
export const deleted: string[] = [];
export const handles = { opened: 0, closed: 0 };
export const fault: { operation?: 'copy' | 'move' | 'read'; after?: boolean; error?: Error } = {};
export function resetFiles() {
  files.clear(); deleted.length = 0; handles.opened = 0; handles.closed = 0;
  fault.operation = undefined; fault.after = false; fault.error = undefined;
}
function failure(operation: string, after: boolean) {
  if (fault.operation === operation && Boolean(fault.after) === after) throw fault.error ?? new Error('controlled file failure');
}
function uri(parts: (string | File | Directory)[]) { return parts.map((part) => typeof part === 'string' ? part : part.uri).reduce((a, b) => `${a.replace(/\/$/, '')}/${b}`); }
export class Directory {
  uri: string;
  constructor(...parts: (string | Directory)[]) { this.uri = uri(parts); }
  create() {}
  list() {
    return [...files.keys()].filter((key) => key.startsWith(`${this.uri}/`) && !key.slice(this.uri.length + 1).includes('/')).map((key) => new File(key));
  }
}
export class File {
  uri: string;
  constructor(...parts: (string | File | Directory)[]) { this.uri = uri(parts); }
  get parentDirectory() { return new Directory(this.uri.slice(0, this.uri.lastIndexOf('/'))); }
  get name() { return this.uri.slice(this.uri.lastIndexOf('/') + 1); }
  get exists() { return files.has(this.uri); }
  get size() { return files.get(this.uri)?.length ?? 0; }
  info() { return { modificationTime: 1 }; }
  async copy(destination: File) {
    failure('copy', false);
    const data = files.get(this.uri);
    if (!data || destination.exists) throw new Error('unavailable or overwrite forbidden');
    files.set(destination.uri, data.slice());
    failure('copy', true);
  }
  async move(destination: File) {
    failure('move', false);
    const data = files.get(this.uri);
    if (!data || destination.exists) throw new Error('unavailable or overwrite forbidden');
    files.set(destination.uri, data); files.delete(this.uri); this.uri = destination.uri;
    failure('move', true);
  }
  delete() { deleted.push(this.uri); files.delete(this.uri); }
  open() {
    handles.opened += 1;
    return {
      readBytes: async (count: number) => { failure('read', false); return files.get(this.uri)!.slice(0, count); },
      close: () => { handles.closed += 1; },
    };
  }
}
export const Paths = { document: new Directory('file:///private') };
export const FileMode = { ReadOnly: 'r' };
