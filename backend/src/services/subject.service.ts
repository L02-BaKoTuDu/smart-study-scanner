import { SubjectModel } from '../models/Subject.model';
import { SlideModel } from '../models/Slide.model';
import { KeywordModel } from '../models/Keyword.model';
import { ApiError } from '../utils/ApiError';

export interface SubjectInput {
  name: string;
  code: string;
  color?: string;
  description?: string;
}

export interface SubjectWithCount {
  id: string;
  name: string;
  code: string;
  color: string;
  description: string;
  slideCount: number;
  keywordCount: number;
  createdAt: Date;
}

/** Chuyển document Mongoose sang DTO dùng cho API. */
export function toSubjectDTO(doc: any, slideCount = 0, keywordCount = 0): SubjectWithCount {
  return {
    id: String(doc._id),
    name: doc.name,
    code: doc.code,
    color: doc.color ?? '#1A56DB',
    description: doc.description ?? '',
    slideCount,
    keywordCount,
    createdAt: doc.createdAt,
  };
}

export async function listSubjects(): Promise<SubjectWithCount[]> {
  const subjects = await SubjectModel.find().sort({ name: 1 }).lean();

  const [slideCounts, keywordCounts] = await Promise.all([
    SlideModel.aggregate([{ $group: { _id: '$subjectId', count: { $sum: 1 } } }]),
    KeywordModel.aggregate([{ $group: { _id: '$subjectId', count: { $sum: 1 } } }]),
  ]);

  const slideMap = new Map(slideCounts.map((s: any) => [String(s._id), s.count]));
  const keywordMap = new Map(keywordCounts.map((k: any) => [String(k._id), k.count]));

  return subjects.map((subject: any) =>
    toSubjectDTO(
      subject,
      slideMap.get(String(subject._id)) ?? 0,
      keywordMap.get(String(subject._id)) ?? 0,
    ),
  );
}

export async function getSubjectById(id: string): Promise<SubjectWithCount> {
  const subject = await SubjectModel.findById(id).lean();
  if (!subject) throw ApiError.notFound(`Không tìm thấy môn học với id "${id}"`);

  const [slideCount, keywordCount] = await Promise.all([
    SlideModel.countDocuments({ subjectId: subject._id }),
    KeywordModel.countDocuments({ subjectId: subject._id }),
  ]);

  return toSubjectDTO(subject, slideCount, keywordCount);
}

export async function createSubject(input: SubjectInput): Promise<SubjectWithCount> {
  const exists = await SubjectModel.findOne({ name: input.name }).lean();
  if (exists) throw ApiError.conflict(`Môn học "${input.name}" đã tồn tại`);

  const subject = await SubjectModel.create({
    name: input.name,
    code: input.code.toUpperCase(),
    color: input.color ?? '#1A56DB',
    description: input.description ?? '',
  });

  return toSubjectDTO(subject.toObject(), 0, 0);
}

export async function updateSubject(
  id: string,
  input: Partial<SubjectInput>,
): Promise<SubjectWithCount> {
  const subject = await SubjectModel.findById(id);
  if (!subject) throw ApiError.notFound(`Không tìm thấy môn học với id "${id}"`);

  if (input.name && input.name !== subject.name) {
    const duplicated = await SubjectModel.findOne({ name: input.name }).lean();
    if (duplicated) throw ApiError.conflict(`Môn học "${input.name}" đã tồn tại`);
    subject.name = input.name;
  }
  if (input.code) subject.code = input.code.toUpperCase();
  if (input.color !== undefined) subject.color = input.color;
  if (input.description !== undefined) subject.description = input.description;

  await subject.save();
  return getSubjectById(id);
}

export async function deleteSubject(id: string): Promise<void> {
  const subject = await SubjectModel.findById(id);
  if (!subject) throw ApiError.notFound(`Không tìm thấy môn học với id "${id}"`);

  // Cascade: xoá slide và keyword thuộc môn này.
  await Promise.all([
    SlideModel.deleteMany({ subjectId: subject._id }),
    KeywordModel.deleteMany({ subjectId: subject._id }),
  ]);
  await subject.deleteOne();
}
