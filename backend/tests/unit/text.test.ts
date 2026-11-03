import { normalizeText, buildSnippet, escapeRegExp } from '../../src/utils/text';

describe('utils/text', () => {
  describe('normalizeText', () => {
    it('chuyển về chữ thường', () => {
      expect(normalizeText('Semaphore')).toBe('semaphore');
    });

    it('bỏ dấu tiếng Việt', () => {
      expect(normalizeText('Phân tử')).toBe('phan tu');
      expect(normalizeText('Đồng bộ')).toBe('dong bo');
    });

    it('loại bỏ ký tự đặc biệt và gộp khoảng trắng', () => {
      expect(normalizeText('b+ tree & index')).toBe('b tree index');
    });

    it('xử lý chuỗi rỗng', () => {
      expect(normalizeText('')).toBe('');
    });
  });

  describe('buildSnippet', () => {
    const text = 'CS301 Process Synchronization. A Semaphore S is an integer variable.';

    it('trả về đoạn chứa từ khoá', () => {
      const snippet = buildSnippet(text, 'Semaphore', 20);
      expect(snippet.toLowerCase()).toContain('semaphore');
    });

    it('thêm dấu … khi bị cắt', () => {
      const snippet = buildSnippet(text, 'Semaphore', 10);
      expect(snippet.startsWith('…')).toBe(true);
      expect(snippet.endsWith('…')).toBe(true);
    });

    it('không tìm thấy từ khoá thì trả về đầu văn bản', () => {
      expect(buildSnippet(text, 'zzz')).toBe(text.slice(0, 160));
    });

    it('từ khoá rỗng thì trả về đầu văn bản', () => {
      expect(buildSnippet(text, '')).toBe(text.slice(0, 160));
    });
  });

  describe('escapeRegExp', () => {
    it('escape ký tự đặc biệt', () => {
      expect(escapeRegExp('b+ tree')).toBe('b\\+ tree');
      expect(new RegExp(escapeRegExp('b+ tree'), 'i').test('B+ Tree')).toBe(true);
    });
  });
});
