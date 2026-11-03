import { KeywordModel } from '../models/Keyword.model';
import { SubjectModel } from '../models/Subject.model';
import { ApiError } from '../utils/ApiError';

export interface KeywordDTO {
  id: string;
  subjectId: string;
  subjectName?: string;
  term: string;
  enabled: boolean;
  createdAt: Date;
}

export function toKeywordDTO(doc: any, subjectName?: string): KeywordDTO {
  return {
    id: String(doc._id),
    subjectId: String(doc.subjectId),
    subjectName,
    term: doc.term,
    enabled: doc.enabled ?? true,
    createdAt: doc.createdAt,
  };
}

export async function listKeywords(subjectId: string): Promise<KeywordDTO[]> {
  const subject = await SubjectModel.findById(subjectId).lean();
  if (!subject) throw ApiError.notFound(`Không tìm thấy môn học với id "${subjectId}"`);

  const keywords = await KeywordModel.find({ subjectId }).sort({ term: 1 }).lean();
  return keywords.map((kw: any) => toKeywordDTO(kw, subject.name));
}

export async function addKeyword(subjectId: string, term: string): Promise<KeywordDTO> {
  const subject = await SubjectModel.findById(subjectId).lean();
  if (!subject) throw ApiError.notFound(`Không tìm thấy môn học với id "${subjectId}"`);

  const normalized = term.trim().toLowerCase();
  const existing = await KeywordModel.findOne({ subjectId, term: normalized }).lean();
  if (existing) throw ApiError.conflict(`Keyword "${normalized}" đã tồn tại cho môn học này`);

  const keyword = await KeywordModel.create({ subjectId, term: normalized, enabled: true });
  return toKeywordDTO(keyword.toObject(), subject.name);
}

export async function deleteKeyword(id: string): Promise<void> {
  const keyword = await KeywordModel.findById(id);
  if (!keyword) throw ApiError.notFound(`Không tìm thấy keyword với id "${id}"`);
  await keyword.deleteOne();
}
