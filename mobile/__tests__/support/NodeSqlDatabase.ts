import { DatabaseSync, backup } from 'node:sqlite';
import type { SqlDatabase, SqlExecutor, SqlValue } from '../../src/core/infrastructure/database/SqlDatabase';

/** Real host SQLite; excluded from the native snapshot. Expo needs its own probes. */
export class NodeSqlDatabase implements SqlDatabase {
  readonly native: DatabaseSync;
  backups = 0;
  constructor(file = ':memory:', private readonly backupFile?: string) { this.native = new DatabaseSync(file); }
  async exec(sql: string) { this.native.exec(sql); }
  async run(sql: string, parameters: readonly SqlValue[] = []) {
    const result = this.native.prepare(sql).run(...parameters);
    return { changes: Number(result.changes), lastInsertRowId: Number(result.lastInsertRowid) };
  }
  async get<T>(sql: string, parameters: readonly SqlValue[] = []): Promise<T | null> {
    return (this.native.prepare(sql).get(...parameters) as T | undefined) ?? null;
  }
  async all<T>(sql: string, parameters: readonly SqlValue[] = []): Promise<T[]> {
    return this.native.prepare(sql).all(...parameters) as T[];
  }
  async exclusive<T>(work: (transaction: SqlExecutor) => Promise<T>): Promise<T> {
    this.native.exec('BEGIN IMMEDIATE');
    try { const result = await work(this); this.native.exec('COMMIT'); return result; }
    catch (error) { this.native.exec('ROLLBACK'); throw error; }
  }
  async backup() {
    if (!this.backupFile) throw new Error('Host backup destination required');
    await backup(this.native, this.backupFile);
    this.backups += 1;
  }
  async close() { this.native.close(); }
}
