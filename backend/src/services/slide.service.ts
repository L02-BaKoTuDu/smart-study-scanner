import { SlideModel } from '../models/Slide.model';
import { SubjectModel } from '../models/Subject.model';
import { ApiError } from '../utils/ApiError';

export interface SlideInput {
  subjectId?: string | null;
  title: string;
  lecture?: string;
  imageUrl?: string;
  ocrText?: string;
  keywords?: string[];
  bbox?: string;
  confidence?: number;
  capturedAt?: string;
}

export interface SlideDTO {
  id: string;
  subjectId: string | null;
  subject?: { id: string; name: string; code: string; color: string } | null;
  title: string;
  lecture: string;
  imageUrl: string;
  ocrText: string;
  keywords: string[];
  bbox: string;
  confidence: number;
  capturedAt: Date;
  createdAt: Date;
}

export function toSlideDTO(doc: any, subject?: any): SlideDTO {
  return {
    id: String(doc._id),
    subjectId: doc.subjectId ? String(doc.subjectId) : null,
    subject: subject
      ? { id: String(subject._id), name: subject.name, code: subject.code, color: subject.color }
      : null,
    title: doc.title,
    lecture: doc.lecture ?? '',
    imageUrl: doc.imageUrl ?? '',
    ocrText: doc.ocrText ?? '',
    keywords: doc.keywords ?? [],
    bbox: doc.bbox ?? '',
    confidence: doc.confidence ?? 0,
    capturedAt: doc.capturedAt ?? doc.createdAt,
    createdAt: doc.createdAt,
  };
}

export interface ListSlidesOptions {
  subjectId?: string;
  limit?: number;
  skip?: number;
}

export async function listSlides(options: ListSlidesOptions = {}): Promise<SlideDTO[]> {
  const filter: Record<string, unknown> = {};

  if (options.subjectId) {
    // Chấp nhận cả ObjectId, tên môn học hoặc mã môn (ví dụ "OS").
    const isObjectId = /^[0-9a-fA-F]{24}$/.test(options.subjectId);
    if (isObjectId) {
      filter.subjectId = options.subjectId;
    } else {
      const subject = await SubjectModel.findOne({
        $or: [{ name: options.subjectId }, { code: options.subjectId.toUpperCase() }],
      }).lean();
      filter.subjectId = subject ? subject._id : '__no_such_subject__';
    }
  }

  const slides = await SlideModel.find(filter)
    .sort({ capturedAt: -1 })
    .skip(options.skip ?? 0)
    .limit(options.limit ?? 50)
    .lean();

  const subjectIds = [...new Set(slides.map((s: any) => String(s.subjectId ?? '')).filter(Boolean))];
  const subjects = subjectIds.length
    ? await SubjectModel.find({ _id: { $in: subjectIds } }).lean()
    : [];
  const subjectMap = new Map(subjects.map((s: any) => [String(s._id), s]));

  return slides.map((slide: any) =>
    toSlideDTO(slide, slide.subjectId ? subjectMap.get(String(slide.subjectId)) : undefined),
  );
}

export async function getSlideById(id: string): Promise<SlideDTO> {
  const slide = await SlideModel.findById(id).lean();
  if (!slide) throw ApiError.notFound(`Không tìm thấy slide với id "${id}"`);

  const subject = slide.subjectId ? await SubjectModel.findById(slide.subjectId).lean() : null;
  return toSlideDTO(slide, subject ?? undefined);
}

export async function createSlide(input: SlideInput): Promise<SlideDTO> {
  let subjectId: string | null = null;
  if (input.subjectId) {
    const subject = await SubjectModel.findById(input.subjectId).lean();
    if (!subject) throw ApiError.badRequest(`Môn học với id "${input.subjectId}" không tồn tại`);
    subjectId = subject._id as unknown as string;
  }

  const slide = await SlideModel.create({
    subjectId,
    title: input.title,
    lecture: input.lecture ?? '',
    imageUrl: input.imageUrl ?? '',
    ocrText: input.ocrText ?? '',
    keywords: input.keywords ?? [],
    bbox: input.bbox ?? '',
    confidence: input.confidence ?? 0,
    capturedAt: input.capturedAt ? new Date(input.capturedAt) : new Date(),
  });

  return getSlideById(String(slide._id));
}

export async function updateSlide(id: string, input: Partial<SlideInput>): Promise<SlideDTO> {
  const slide = await SlideModel.findById(id);
  if (!slide) throw ApiError.notFound(`Không tìm thấy slide với id "${id}"`);

  if (input.subjectId !== undefined) {
    if (input.subjectId === null) {
      slide.subjectId = null;
    } else {
      const subject = await SubjectModel.findById(input.subjectId).lean();
      if (!subject) throw ApiError.badRequest(`Môn học với id "${input.subjectId}" không tồn tại`);
      slide.subjectId = subject._id;
    }
  }
  if (input.title !== undefined) slide.title = input.title;
  if (input.lecture !== undefined) slide.lecture = input.lecture;
  if (input.imageUrl !== undefined) slide.imageUrl = input.imageUrl;
  if (input.ocrText !== undefined) slide.ocrText = input.ocrText;
  if (input.keywords !== undefined) slide.keywords = input.keywords;
  if (input.bbox !== undefined) slide.bbox = input.bbox;
  if (input.confidence !== undefined) slide.confidence = input.confidence;
  if (input.capturedAt !== undefined) slide.capturedAt = new Date(input.capturedAt);

  await slide.save();
  return getSlideById(id);
}

export async function deleteSlide(id: string): Promise<void> {
  const slide = await SlideModel.findById(id);
  if (!slide) throw ApiError.notFound(`Không tìm thấy slide với id "${id}"`);
  await slide.deleteOne();
}
