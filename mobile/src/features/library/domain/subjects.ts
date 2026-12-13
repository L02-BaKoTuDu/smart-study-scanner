import type { Result } from '../../../core/contracts/result';
import { err, ok } from '../../../core/contracts/result';
import type { LibraryError } from './ocrWork';

export type Subject = {
  readonly id:string; readonly displayName:string; readonly normalizedName:string;
  readonly code:string | null; readonly color:string | null; readonly description:string | null;
  readonly createdAt:number; readonly updatedAt:number; readonly revision:number; readonly count:number;
};
export interface SubjectCommands {
  create(name:string):Promise<Result<Subject,LibraryError>>;
  rename(id:string,expectedRevision:number,name:string):Promise<Result<Subject,LibraryError>>;
  delete(id:string,expectedRevision:number):Promise<Result<void,LibraryError>>;
}
export interface SubjectQueries { get(id:string):Promise<Result<Subject,LibraryError>> }
/** Case-insensitive NFC identity retains accents; limits count Unicode codepoints. */
export function subjectName(value:unknown):Result<{ displayName:string; normalizedName:string },LibraryError> {
  if (typeof value!=='string' || value.includes('\0')) return err({ code:'Validation',field:'subject' });
  const displayName=value.normalize('NFC').replace(/\s+/gu,' ').trim();
  if (Array.from(displayName).length<1 || Array.from(displayName).length>120) return err({ code:'Validation',field:'subject' });
  return ok(Object.freeze({ displayName,normalizedName:displayName.toLowerCase().normalize('NFC') }));
}
