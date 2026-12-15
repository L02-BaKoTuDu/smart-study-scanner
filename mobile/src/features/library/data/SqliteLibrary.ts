import { isUuid } from '../../../core/contracts/ids';
import { foldText } from '../../../core/text/foldText';
import { err, ok, type Result } from '../../../core/contracts/result';
import type { SqlDatabase, SqlExecutor, SqlValue } from '../../../core/infrastructure/database/SqlDatabase';
import type { WriteCoordinator } from '../../../core/infrastructure/database/WriteCoordinator';
import type { Document, DocumentDetail, LibraryQueries, LibrarySearchInput, SaveReceipt, SaveRepository, SubjectSummary } from '../domain/documents';
import type { LibraryError } from '../domain/ocrWork';

type Row = { id: string; title: string; subject_id: string | null; image_key: string; image_width: number; image_height: number;
  image_mime: 'image/jpeg' | 'image/png'; image_bytes: number; image_revision: number; source: 'gallery' | 'camera';
  captured_at: number | null; created_at: number; updated_at: number; revision: number;
  subject_name: string | null; ocr_state: DocumentDetail['ocrState']; ocr_text: string | null };
const detailSql = `SELECT d.*,s.display_name AS subject_name,o.state AS ocr_state,o.text AS ocr_text
  FROM documents d LEFT JOIN subjects s ON s.id=d.subject_id JOIN ocr_records o ON o.document_id=d.id`;
const dateSql = 'COALESCE(d.captured_at,d.created_at)';
const queryFailure = () => err<LibraryError>({ code: 'Validation', field: 'query' });
const sizeValid = (limit: number) => Number.isSafeInteger(limit) && limit >= 1 && limit <= 100;
/** Version1 projection normalization; query interpretation belongs to Search. */
export const foldTitle = foldText;
function map(row: Row): DocumentDetail {
  return Object.freeze({ id: row.id, title: row.title, subjectId: row.subject_id,
    image: Object.freeze({ kind: 'stored' as const, key: row.image_key, width: row.image_width, height: row.image_height, mimeType: row.image_mime }),
    imageBytes: row.image_bytes, imageRevision: row.image_revision, source: row.source, capturedAt: row.captured_at,
    createdAt: row.created_at, updatedAt: row.updated_at, revision: row.revision,
    subjectName: row.subject_name, ocrState: row.ocr_state, ocrText: row.ocr_text });
}
export function safeDatabaseFailure(error: unknown): LibraryError {
  const message = error instanceof Error ? error.message : '';
  return { code: /SQLITE_FULL|database or disk is full|ENOSPC/i.test(message) ? 'StorageFull' : 'DatabaseUnavailable' };
}

export class SqliteLibrary implements SaveRepository, LibraryQueries {
  private readonly observers = new Set<() => void>();
  constructor(readonly database: SqlDatabase, readonly writes: WriteCoordinator) {}
  serialize<T>(work: () => Promise<T>) { return this.writes.run(work); }
  subscribe(listener: () => void) { this.observers.add(listener); return () => { this.observers.delete(listener); }; }
  publish() { for (const listener of [...this.observers]) { try { listener(); } catch { /* Hints are isolated. */ } } }
  async receipt(id: string): Promise<SaveReceipt | null> {
    const row = await this.database.get<{ input_identity: string; disposition: 'saved' | 'deleted' }>('SELECT input_identity,disposition FROM save_receipts WHERE id=?', [id]);
    return row ? { identity: row.input_identity, disposition: row.disposition } : null;
  }
  async document(id: string): Promise<Document | null> {
    const row = await this.database.get<Row>(`${detailSql} WHERE d.id=?`, [id]);
    return row ? map(row) : null;
  }
  async commit(document: Document, identity: string): Promise<Result<void, LibraryError>> {
    try { return await this.database.exclusive(async (tx) => {
      const receipt = await tx.get<{ input_identity: string; disposition: string }>('SELECT input_identity,disposition FROM save_receipts WHERE id=?', [document.id]);
      if (receipt) return err({ code: receipt.input_identity !== identity ? 'Conflict' : receipt.disposition === 'deleted' ? 'AlreadyDeleted' : 'Conflict' });
      if (document.subjectId !== null && !await tx.get('SELECT id FROM subjects WHERE id=?', [document.subjectId])) return err({ code: 'Validation', field: 'subject' });
      await this.insert(tx, document, identity);
      return ok(undefined);
    }); } catch (error) { return err(safeDatabaseFailure(error)); }
  }
  private async insert(tx: SqlExecutor, d: Document, identity: string) {
    await tx.run(`INSERT INTO documents(id,title,subject_id,image_key,image_width,image_height,image_mime,image_bytes,
      image_revision,source,captured_at,created_at,updated_at,revision) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
    [d.id,d.title,d.subjectId,d.image.key,d.image.width,d.image.height,d.image.mimeType,d.imageBytes,d.imageRevision,d.source,d.capturedAt,d.createdAt,d.updatedAt,d.revision]);
    await tx.run("INSERT INTO ocr_records(document_id,image_revision,state) VALUES(?,?,'pending')", [d.id,d.imageRevision]);
    await tx.run('INSERT INTO search_projection(document_id,title_folded) VALUES(?,?)', [d.id,foldTitle(d.title)]);
    await tx.run("INSERT INTO save_receipts(id,input_identity,disposition,created_at) VALUES(?,?,'saved',?)", [d.id,identity,d.createdAt]);
  }
  async isImageReferenced(key: string) { return Boolean(await this.database.get('SELECT id FROM documents WHERE image_key=? LIMIT 1', [key])); }
  async queueCleanup(key: string, now: number) { await this.database.run('INSERT OR IGNORE INTO file_gc(image_key,queued_at) VALUES(?,?)', [key,now]); }
  async get(id: string): Promise<Result<DocumentDetail, LibraryError>> {
    if (!isUuid(id)) return err({ code: 'Validation', field: 'id' });
    try { const row = await this.database.get<Row>(`${detailSql} WHERE d.id=?`, [id]); return row ? ok(map(row)) : err({ code: 'NotFound' }); }
    catch (error) { return err(safeDatabaseFailure(error)); }
  }
  async list(input: Parameters<LibraryQueries['list']>[0]): ReturnType<LibraryQueries['list']> {
    const limit = input?.limit ?? 30, after = input?.after;
    if (!sizeValid(limit) || !input?.scope || !['all','uncategorized','subject'].includes(input.scope.kind) ||
      (input.scope.kind === 'subject' && !isUuid(input.scope.id)) ||
      (after && (!isUuid(after.id) || !Number.isSafeInteger(after.date) || after.date < 0))) return queryFailure();
    const where: string[] = [], values: SqlValue[] = [];
    if (input.scope.kind === 'subject') { where.push('d.subject_id=?'); values.push(input.scope.id); }
    if (input.scope.kind === 'uncategorized') where.push('d.subject_id IS NULL');
    if (after) { where.push(`(${dateSql}<? OR (${dateSql}=? AND d.id<?))`); values.push(after.date,after.date,after.id); }
    values.push(limit + 1);
    try {
      const rows = await this.database.all<Row>(`${detailSql}${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY ${dateSql} DESC,d.id DESC LIMIT ?`, values);
      const items = rows.slice(0,limit).map(map), last = items[items.length - 1];
      return ok({ items, next: rows.length > limit ? { date: last.capturedAt ?? last.createdAt, id: last.id } : null });
    } catch (error) { return err(safeDatabaseFailure(error)); }
  }
  async subjects(input: Parameters<LibraryQueries['subjects']>[0] = {}): ReturnType<LibraryQueries['subjects']> {
    if (!input || typeof input !== 'object') return queryFailure();
    const limit = input.limit ?? 30, after = input.after,sort=input.sort ?? 'name-asc';
    if (!sizeValid(limit) || !['name-asc','name-desc','created-asc','created-desc'].includes(sort)) return queryFailure();
    const byName=sort.startsWith('name-'),asc=sort.endsWith('-asc'),column=byName ? 's.normalized_name' : 's.created_at',op=asc ? '>' : '<',direction=asc ? 'ASC' : 'DESC';
    let cursor:string|number|undefined;
    if(after) {
      if(!isUuid(after.id)) return queryFailure();
      if(sort==='name-asc') { if(!('name' in after)) return queryFailure(); cursor=after.name; }
      else { if(!('sort' in after) || after.sort!==sort) return queryFailure(); cursor=after.value; }
      if(byName ? typeof cursor!=='string' || cursor.length>480 : typeof cursor!=='number' || !Number.isSafeInteger(cursor) || cursor<0) return queryFailure();
    }
    try {
      const rows = await this.database.all<{ id: string; display_name: string; normalized_name: string; created_at:number; count: number; revision: number }>(
        `SELECT s.id,s.display_name,s.normalized_name,s.created_at,s.revision,COUNT(d.id) AS count FROM subjects s LEFT JOIN documents d ON d.subject_id=s.id
        ${after ? `WHERE (${column}${op}? OR (${column}=? AND s.id${op}?))` : ''}
        GROUP BY s.id ORDER BY ${column} ${direction},s.id ${direction} LIMIT ?`, after ? [cursor!,cursor!,after.id,limit+1] : [limit+1]);
      const selected = rows.slice(0,limit), last = selected[selected.length-1];
      const items: SubjectSummary[] = selected.map((s) => Object.freeze({ id:s.id,displayName:s.display_name,count:s.count,revision:s.revision }));
      return ok({ items, next: rows.length > limit ? sort==='name-asc' ? { name:last.normalized_name,id:last.id } : { sort,value:byName ? last.normalized_name : last.created_at,id:last.id } : null });
    } catch (error) { return err(safeDatabaseFailure(error)); }
  }
  async uncategorizedCount(): Promise<Result<number, LibraryError>> {
    try { const row = await this.database.get<{ count: number }>('SELECT COUNT(*) AS count FROM documents WHERE subject_id IS NULL'); return ok(row?.count ?? 0); }
    catch (error) { return err(safeDatabaseFailure(error)); }
  }
  /**
   * One row per document: a single FTS join row cannot duplicate a UUID, and the
   * title always participates so pending/failed/no-text OCR never hides a title hit.
   * The match expression is built by the shared literal tokenizer and bound as a value.
   */
  async search(input: LibrarySearchInput): Promise<Result<import('../domain/documents').DocumentPage, LibraryError>> {
    if (!input || typeof input !== 'object' || !input.scope || !['all','uncategorized','subject'].includes(input.scope.kind) ||
      (input.scope.kind === 'subject' && !isUuid(input.scope.id))) return queryFailure();
    const limit = input.limit ?? 30, after = input.after, order = input.order ?? 'newest', match = input.match;
    if (!sizeValid(limit) || !['newest','oldest'].includes(order) ||
      (after && (!isUuid(after.id) || !Number.isSafeInteger(after.date) || after.date < 0)) ||
      (match !== undefined && match !== null && (typeof match !== 'string' || match.length === 0 || match.length > 512)) ||
      (input.from !== undefined && (!Number.isSafeInteger(input.from) || input.from < 0)) ||
      (input.to !== undefined && (!Number.isSafeInteger(input.to) || input.to < 0)) ||
      (input.from !== undefined && input.to !== undefined && input.from > input.to)) return queryFailure();
    const where: string[] = [], values: SqlValue[] = [];
    if (input.scope.kind === 'subject') { where.push('d.subject_id=?'); values.push(input.scope.id); }
    if (input.scope.kind === 'uncategorized') where.push('d.subject_id IS NULL');
    if (input.from !== undefined) { where.push(`${dateSql}>=?`); values.push(input.from); }
    if (input.to !== undefined) { where.push(`${dateSql}<?`); values.push(input.to); }
    const op = order === 'newest' ? '<' : '>', direction = order === 'newest' ? 'DESC' : 'ASC';
    if (after) { where.push(`(${dateSql}${op}? OR (${dateSql}=? AND d.id${op}?))`); values.push(after.date, after.date, after.id); }
    const join = match ? ' JOIN document_search ON document_search.rowid=(SELECT rowid FROM search_projection WHERE document_id=d.id)' : '';
    if (match) { where.push('document_search MATCH ?'); values.push(match); }
    values.push(limit + 1);
    try {
      const rows = await this.database.all<Row>(`${detailSql}${join}${where.length ? ' WHERE ' + where.join(' AND ') : ''} ORDER BY ${dateSql} ${direction},d.id ${direction} LIMIT ?`, values);
      const items = rows.slice(0, limit).map(map), last = items[items.length - 1];
      return ok({ items, next: rows.length > limit ? { date: last.capturedAt ?? last.createdAt, id: last.id } : null });
    } catch (error) { return err(safeDatabaseFailure(error)); }
  }
}
