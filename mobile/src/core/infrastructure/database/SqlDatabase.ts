export type SqlValue = string | number | null | Uint8Array;
export interface SqlExecutor {
  /** Trusted, static schema statements only. Bind all external values. */
  exec(sql: string): Promise<void>;
  run(sql: string, parameters?: readonly SqlValue[]): Promise<{ changes: number; lastInsertRowId: number }>;
  get<T>(sql: string, parameters?: readonly SqlValue[]): Promise<T | null>;
  all<T>(sql: string, parameters?: readonly SqlValue[]): Promise<T[]>;
}
export interface SqlDatabase extends SqlExecutor {
  exclusive<T>(work: (transaction: SqlExecutor) => Promise<T>): Promise<T>;
  backup(): Promise<void>;
  close(): Promise<void>;
}
