import request from 'supertest';
import { createApp } from '../../src/app';
import { SubjectModel } from '../../src/models/Subject.model';
import { SlideModel } from '../../src/models/Slide.model';
import { KeywordModel } from '../../src/models/Keyword.model';

const app = createApp();

async function seedSubject() {
  return SubjectModel.create({
    name: 'Operating Systems',
    code: 'OS',
    color: '#1A56DB',
    description: 'CS301',
  });
}

async function seedSlide(subjectId: any, overrides: Record<string, unknown> = {}) {
  return SlideModel.create({
    subjectId,
    title: 'Process Synchronization & Mutex',
    lecture: 'Lecture 08',
    ocrText:
      'CS301: Process Synchronization. A Semaphore S is an integer variable accessed solely through atomic wait(S) and signal(S) operations.',
    keywords: ['semaphore', 'mutex', 'critical section'],
    bbox: '[124, 88, 310, 142]',
    confidence: 99.4,
    ...overrides,
  });
}

describe('Health API', () => {
  it('GET /api/health trả 200 OK với status ok', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.db).toBe('connected');
    expect(typeof res.body.data.uptime).toBe('number');
  });
});

describe('Subjects API', () => {
  it('GET /api/subjects trả về danh sách rỗng khi chưa có dữ liệu', async () => {
    const res = await request(app).get('/api/subjects');

    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it('POST /api/subjects tạo môn học mới', async () => {
    const res = await request(app)
      .post('/api/subjects')
      .send({ name: 'Operating Systems', code: 'os', color: '#1A56DB' });

    expect(res.status).toBe(201);
    expect(res.body.data.name).toBe('Operating Systems');
    expect(res.body.data.code).toBe('OS'); // tự uppercase
    expect(res.body.data.slideCount).toBe(0);
  });

  it('POST /api/subjects trả 400 khi thiếu field bắt buộc', async () => {
    const res = await request(app).post('/api/subjects').send({ name: 'OS' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('BAD_REQUEST');
  });

  it('POST /api/subjects trả 409 khi tên môn học trùng', async () => {
    await seedSubject();

    const res = await request(app)
      .post('/api/subjects')
      .send({ name: 'Operating Systems', code: 'OS2' });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
  });

  it('GET /api/subjects/:id trả 404 khi không tồn tại', async () => {
    const res = await request(app).get('/api/subjects/652f1c2a9b1e4c0012a3b4c5');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('PUT /api/subjects/:id cập nhật thông tin môn học', async () => {
    const subject = await seedSubject();

    const res = await request(app)
      .put(`/api/subjects/${subject._id}`)
      .send({ description: 'CS301 — Hệ điều hành' });

    expect(res.status).toBe(200);
    expect(res.body.data.description).toBe('CS301 — Hệ điều hành');
  });

  it('DELETE /api/subjects/:id xoá cascade slide và keyword', async () => {
    const subject = await seedSubject();
    await seedSlide(subject._id);
    await KeywordModel.create({ subjectId: subject._id, term: 'semaphore' });

    const res = await request(app).delete(`/api/subjects/${subject._id}`);

    expect(res.status).toBe(200);
    expect(await SlideModel.countDocuments()).toBe(0);
    expect(await KeywordModel.countDocuments()).toBe(0);
  });
});

describe('Slides API', () => {
  it('POST /api/slides tạo slide gắn môn học', async () => {
    const subject = await seedSubject();

    const res = await request(app)
      .post('/api/slides')
      .send({
        subjectId: String(subject._id),
        title: 'Process Synchronization & Mutex',
        ocrText: 'A Semaphore S is an integer variable.',
        keywords: ['semaphore'],
        confidence: 99.4,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.subject.name).toBe('Operating Systems');
    expect(res.body.data.keywords).toEqual(['semaphore']);
  });

  it('POST /api/slides trả 400 khi subjectId không tồn tại', async () => {
    const res = await request(app)
      .post('/api/slides')
      .send({ subjectId: '652f1c2a9b1e4c0012a3b4c5', title: 'Test' });

    expect(res.status).toBe(400);
  });

  it('GET /api/slides lọc theo môn học', async () => {
    const subject = await seedSubject();
    await seedSlide(subject._id);

    const res = await request(app).get('/api/slides').query({ subject: 'OS' });

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
  });

  it('GET /api/slides/:id trả 404 khi không tồn tại', async () => {
    const res = await request(app).get('/api/slides/652f1c2a9b1e4c0012a3b4c5');

    expect(res.status).toBe(404);
  });

  it('PUT /api/slides/:id gán lại môn học', async () => {
    const subject = await seedSubject();
    const slide = await seedSlide(subject._id);

    const res = await request(app)
      .put(`/api/slides/${slide._id}`)
      .send({ subjectId: null, title: 'Đã đổi tên' });

    expect(res.status).toBe(200);
    expect(res.body.data.subjectId).toBeNull();
    expect(res.body.data.title).toBe('Đã đổi tên');
  });

  it('DELETE /api/slides/:id xoá slide', async () => {
    const subject = await seedSubject();
    const slide = await seedSlide(subject._id);

    const res = await request(app).delete(`/api/slides/${slide._id}`);

    expect(res.status).toBe(200);
    expect(await SlideModel.countDocuments()).toBe(0);
  });
});

describe('Search API', () => {
  it('GET /api/search trả kết quả khớp từ khoá', async () => {
    const subject = await seedSubject();
    await seedSlide(subject._id);

    const res = await request(app).get('/api/search').query({ q: 'semaphore' });

    expect(res.status).toBe(200);
    expect(res.body.data.results).toHaveLength(1);
    expect(res.body.data.results[0].title).toContain('Process Synchronization');
    expect(res.body.data.meta.total).toBe(1);
    expect(typeof res.body.data.meta.tookMs).toBe('number');
  });

  it('GET /api/search không phân biệt hoa/thường', async () => {
    const subject = await seedSubject();
    await seedSlide(subject._id);

    const res = await request(app).get('/api/search').query({ q: 'SEMAPHORE' });

    expect(res.body.data.results).toHaveLength(1);
  });

  it('GET /api/search trả rỗng khi không có kết quả', async () => {
    const res = await request(app).get('/api/search').query({ q: 'khong-ton-tai-abcxyz' });

    expect(res.status).toBe(200);
    expect(res.body.data.results).toEqual([]);
  });

  it('GET /api/search hỗ trợ nhiều từ khoá (AND)', async () => {
    const subject = await seedSubject();
    await seedSlide(subject._id);

    const res = await request(app).get('/api/search').query({ q: 'semaphore mutex' });

    expect(res.body.data.results).toHaveLength(1);

    const noMatch = await request(app).get('/api/search').query({ q: 'semaphore deadlock' });
    expect(noMatch.body.data.results).toHaveLength(0);
  });

  it('GET /api/search lọc theo môn học không tồn tại', async () => {
    const res = await request(app).get('/api/search').query({ q: 'semaphore', subject: 'KhongTonTai' });

    expect(res.status).toBe(200);
    expect(res.body.data.results).toEqual([]);
  });
});

describe('Keywords API', () => {
  it('POST /api/subjects/:id/keywords thêm keyword rule', async () => {
    const subject = await seedSubject();

    const res = await request(app)
      .post(`/api/subjects/${subject._id}/keywords`)
      .send({ term: 'Critical Section' });

    expect(res.status).toBe(201);
    expect(res.body.data.term).toBe('critical section'); // tự lowercase
    expect(res.body.data.subjectName).toBe('Operating Systems');
  });

  it('POST /api/subjects/:id/keywords trả 409 khi trùng', async () => {
    const subject = await seedSubject();
    await KeywordModel.create({ subjectId: subject._id, term: 'semaphore' });

    const res = await request(app)
      .post(`/api/subjects/${subject._id}/keywords`)
      .send({ term: 'semaphore' });

    expect(res.status).toBe(409);
  });

  it('GET /api/subjects/:id/keywords trả 404 khi môn học không tồn tại', async () => {
    const res = await request(app).get('/api/subjects/652f1c2a9b1e4c0012a3b4c5/keywords');

    expect(res.status).toBe(404);
  });

  it('DELETE /api/keywords/:id xoá keyword', async () => {
    const subject = await seedSubject();
    const keyword = await KeywordModel.create({ subjectId: subject._id, term: 'semaphore' });

    const res = await request(app).delete(`/api/keywords/${keyword._id}`);

    expect(res.status).toBe(200);
    expect(await KeywordModel.countDocuments()).toBe(0);
  });
});

describe('Stats API', () => {
  it('GET /api/stats trả số liệu tổng quan', async () => {
    const subject = await seedSubject();
    await seedSlide(subject._id);
    await KeywordModel.create({ subjectId: subject._id, term: 'semaphore' });

    const res = await request(app).get('/api/stats');

    expect(res.status).toBe(200);
    expect(res.body.data.totalSlides).toBe(1);
    expect(res.body.data.totalSubjects).toBe(1);
    expect(res.body.data.totalKeywords).toBe(1);
    expect(res.body.data.bySubject[0].subject).toBe('Operating Systems');
  });
});

describe('Error handling', () => {
  it('404 cho endpoint không tồn tại', async () => {
    const res = await request(app).get('/api/khong-ton-tai');

    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });

  it('GET / trả metadata API', async () => {
    const res = await request(app).get('/');

    expect(res.status).toBe(200);
    expect(res.body.data.documentation).toBe('/api-docs');
  });
});
