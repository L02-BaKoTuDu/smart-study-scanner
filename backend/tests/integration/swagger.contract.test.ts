import request from 'supertest';
import { createApp } from '../../src/app';

const app = createApp();

/**
 * Contract test: đảm bảo tài liệu Swagger khớp với hành vi thật của app.
 * Đây là test chốt "tài liệu = hành vi" — tránh tình trạng Swagger mô tả endpoint
 * không tồn tại (điểm yếu phổ biến khi dùng swagger-jsdoc).
 */
describe('Swagger OpenAPI contract', () => {
  let spec: any;

  beforeAll(async () => {
    const res = await request(app).get('/api-docs.json');
    expect(res.status).toBe(200);
    spec = res.body;
  });

  it('spec dùng OpenAPI 3.0.0 và có đủ thông tin cơ bản', () => {
    expect(spec.openapi).toBe('3.0.0');
    expect(spec.info.title).toBe('Smart Study Scanner API');
    expect(spec.info.version).toBe('1.0.0');
  });

  it('có đủ 6 tag theo thiết kế', () => {
    const tags = spec.tags.map((t: any) => t.name);
    expect(tags).toEqual(
      expect.arrayContaining(['Health', 'Subjects', 'Slides', 'Search', 'Keywords', 'Stats']),
    );
  });

  it('có ít nhất 9 path / 16 operation được mô tả', () => {
    const paths = Object.keys(spec.paths);
    expect(paths.length).toBeGreaterThanOrEqual(9);

    const operationCount = paths.reduce(
      (total, item) => total + Object.keys((spec.paths as any)[item]).length,
      0,
    );
    expect(operationCount).toBeGreaterThanOrEqual(16);
  });

  it('mọi path trong spec đều được app xử lý (không rơi vào 404-not-found hoặc 500)', async () => {
    // Thay placeholder {id} bằng ObjectId hợp lệ để request tới đúng handler thật.
    // Nếu endpoint không tồn tại, Express trả 404 với message chứa "Không tìm thấy endpoint".
    // Nếu endpoint tồn tại → trả 200/400/404 tùy nghiệp vụ.
    const paths = Object.keys(spec.paths);
    expect(paths.length).toBeGreaterThan(0);

    for (const [path, item] of Object.entries<any>(spec.paths)) {
      const method = Object.keys(item)[0].toLowerCase();
      const concretePath = path.replace(/\{[^}]+\}/g, '652f1c2a9b1e4c0012a3b4c5');
      const res = await (request(app) as any)[method](concretePath);
      expect(res.status).not.toBe(500);
      if (res.status === 404) {
        expect(res.body?.error?.message ?? '').not.toContain('Không tìm thấy endpoint');
      }
    }
  });

  it('mỗi operation đều có summary và responses', () => {
    for (const [path, item] of Object.entries<any>(spec.paths)) {
      for (const [method, operation] of Object.entries<any>(item)) {
        expect(`${method.toUpperCase()} ${path}`).toBeDefined();
        expect(operation.summary).toBeTruthy();
        expect(operation.responses).toBeDefined();
        expect(Object.keys(operation.responses).length).toBeGreaterThan(0);
      }
    }
  });

  it('mọi operation đều khai báo tag', () => {
    for (const item of Object.values<any>(spec.paths)) {
      for (const operation of Object.values<any>(item)) {
        expect(Array.isArray(operation.tags)).toBe(true);
        expect(operation.tags.length).toBeGreaterThan(0);
      }
    }
  });

  it('có schemas cho Subject, Slide, Keyword, Error', () => {
    const schemas = Object.keys(spec.components.schemas);
    expect(schemas).toEqual(expect.arrayContaining(['Subject', 'Slide', 'Keyword', 'Error']));
  });

  it('có securityScheme ApiKeyAuth cho endpoint ghi', () => {
    expect(spec.components.securitySchemes.ApiKeyAuth).toBeDefined();
    expect(spec.components.securitySchemes.ApiKeyAuth.name).toBe('x-api-key');
  });

  it('servers list có production và local', () => {
    const urls = spec.servers.map((s: any) => s.url);
    expect(urls.length).toBeGreaterThanOrEqual(2);
    expect(urls.some((u: string) => u.includes('localhost'))).toBe(true);
  });
});
