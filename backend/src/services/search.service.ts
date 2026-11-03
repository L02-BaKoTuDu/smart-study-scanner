import { SlideModel } from '../models/Slide.model';
import { SubjectModel } from '../models/Subject.model';
import { KeywordModel } from '../models/Keyword.model';
import { buildSnippet, escapeRegExp, normalizeText } from '../utils/text';

export interface SearchOptions {
  q?: string;
  subject?: string;
  limit?: number;
}

export interface SearchHit {
  id: string;
  subjectId: string | null;
  subject: { id: string; name: string; code: string; color: string } | null;
  title: string;
  snippet: string;
  matchedKeyword: string;
  keywords: string[];
  bbox: string;
  confidence: number;
  capturedAt: Date;
}

export interface SearchResult {
  results: SearchHit[];
  meta: { total: number; tookMs: number; query: string; subject: string | null };
}

/**
 * Tìm kiếm toàn văn trên title / ocrText / keywords của slide.
 *
 * Dùng regex (case-insensitive) thay vì MongoDB text index vì:
 *  - Cần khớp "b-tree" và "b+ tree" (ký tự đặc biệt) → regex với escape an toàn.
 *  - Cần chuẩn hoá bỏ dấu tiếng Việt phía ứng dụng.
 *  - Tập dữ liệu MVP nhỏ (< 10k slide) nên regex là đủ và cho latency < 1s.
 */
export async function searchSlides(options: SearchOptions = {}): Promise<SearchResult> {
  const startedAt = Date.now();
  const rawQuery = (options.q ?? '').trim();
  const limit = options.limit ?? 20;

  const filter: Record<string, unknown> = {};

  // Lọc theo môn học (theo tên hoặc mã).
  if (options.subject) {
    const subject = await SubjectModel.findOne({
      $or: [{ name: options.subject }, { code: options.subject.toUpperCase() }],
    }).lean();
    if (!subject) {
      return {
        results: [],
        meta: { total: 0, tookMs: Date.now() - startedAt, query: rawQuery, subject: options.subject },
      };
    }
    filter.subjectId = subject._id;
  }

  // Lọc theo từ khoá.
  if (rawQuery) {
    const terms = rawQuery
      .split(/\s+/)
      .map((t) => t.trim())
      .filter(Boolean);
    const patterns = terms.map((term) => new RegExp(escapeRegExp(term), 'i'));
    filter.$and = patterns.map((pattern) => ({
      $or: [{ title: pattern }, { ocrText: pattern }, { keywords: pattern }],
    }));
  }

  const slides = await SlideModel.find(filter).sort({ capturedAt: -1 }).limit(limit).lean();

  const subjectIds = [...new Set(slides.map((s: any) => String(s.subjectId ?? '')).filter(Boolean))];
  const subjects = subjectIds.length
    ? await SubjectModel.find({ _id: { $in: subjectIds } }).lean()
    : [];
  const subjectMap = new Map(subjects.map((s: any) => [String(s._id), s]));

  const normalizedQuery = normalizeText(rawQuery);

  const results: SearchHit[] = slides.map((slide: any) => {
    const subject = slide.subjectId ? subjectMap.get(String(slide.subjectId)) : undefined;

    // Xác định từ khoá khớp để highlight trong Viewer.
    const matchedKeyword = rawQuery
      ? ((slide.keywords ?? []).find((kw: string) => normalizeText(kw).includes(normalizedQuery)) ??
        rawQuery)
      : (slide.keywords ?? [])[0] ?? '—';

    return {
      id: String(slide._id),
      subjectId: slide.subjectId ? String(slide.subjectId) : null,
      subject: subject
        ? { id: String(subject._id), name: subject.name, code: subject.code, color: subject.color }
        : null,
      title: slide.title,
      snippet: buildSnippet(slide.ocrText ?? '', rawQuery),
      matchedKeyword,
      keywords: slide.keywords ?? [],
      bbox: slide.bbox ?? '',
      confidence: slide.confidence ?? 0,
      capturedAt: slide.capturedAt,
    };
  });

  return {
    results,
    meta: { total: results.length, tookMs: Date.now() - startedAt, query: rawQuery, subject: options.subject ?? null },
  };
}

/** Thống kê tổng quan cho màn hình Hub (badge "42 indexed", "42.8 KB index"). */
export async function getStats(): Promise<{
  totalSlides: number;
  totalSubjects: number;
  totalKeywords: number;
  indexSizeKB: number;
  bySubject: { subject: string; code: string; count: number }[];
}> {
  const [totalSlides, totalSubjects, totalKeywords, bySubjectRaw] = await Promise.all([
    SlideModel.countDocuments(),
    SubjectModel.countDocuments(),
    KeywordModel.countDocuments(),
    SlideModel.aggregate([
      { $group: { _id: '$subjectId', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
  ]);

  const subjectIds = bySubjectRaw
    .map((row: any) => String(row._id ?? ''))
    .filter(Boolean);
  const subjects = subjectIds.length
    ? await SubjectModel.find({ _id: { $in: subjectIds } }).lean()
    : [];
  const subjectMap = new Map(subjects.map((s: any) => [String(s._id), s]));

  const bySubject = bySubjectRaw.map((row: any) => {
    const subject = subjectMap.get(String(row._id));
    return {
      subject: subject?.name ?? 'Uncategorized',
      code: subject?.code ?? '—',
      count: row.count,
    };
  });

  // Ước lượng dung lượng index: mean length của ocrText + keywords (bytes).
  const sizeAgg = await SlideModel.aggregate([
    {
      $project: {
        size: {
          $add: [
            { $strLenBytes: { $ifNull: ['$ocrText', ''] } },
            { $multiply: [{ $size: { $ifNull: ['$keywords', []] } }, 24] },
            320, // metadata ảnh + tiêu đề
          ],
        },
      },
    },
    { $group: { _id: null, total: { $sum: '$size' } } },
  ]);

  const indexSizeKB = sizeAgg.length ? Math.round((sizeAgg[0].total / 1024) * 10) / 10 : 0;

  return { totalSlides, totalSubjects, totalKeywords, indexSizeKB, bySubject };
}
