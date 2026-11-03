/**
 * Chuẩn hoá chuỗi để tìm kiếm không phân biệt hoa/thường và bỏ dấu tiếng Việt.
 * "Phân tử" -> "phan tu"; "B-Tree" -> "b tree".
 */
export function normalizeText(input: string): string {
  return (input ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // bỏ dấu thanh/dấu phụ
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Tạo snippet ngắn gồm ngữ cảnh quanh từ khoá khớp. */
export function buildSnippet(text: string, term: string, radius = 80): string {
  const source = text ?? '';
  if (!term) return source.slice(0, radius * 2);

  const haystack = source.toLowerCase();
  const needle = term.toLowerCase();
  const index = haystack.indexOf(needle);

  if (index === -1) return source.slice(0, radius * 2);

  const start = Math.max(0, index - radius);
  const end = Math.min(source.length, index + needle.length + radius);
  const prefix = start > 0 ? '…' : '';
  const suffix = end < source.length ? '…' : '';

  return `${prefix}${source.slice(start, end)}${suffix}`;
}

/** Escape regex để dùng an toàn trong RegExp constructor. */
export function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
