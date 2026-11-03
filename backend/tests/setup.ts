import mongoose from 'mongoose';
// eslint-disable-next-line @typescript-eslint/no-var-requires
const os = require('os');

/**
 * Lưu ý kỹ thuật (quan trọng):
 *
 * MongoDB Driver v7 nạp adapter `os` bằng **dynamic import()** (`import('os')`).
 * Khi chạy dưới Jest (CommonJS sandbox), dynamic import bị nuốt lỗi → `options.runtime`
 * reject → `makeClientMetadata()` không tạo được trường `driver` → client metadata rỗng →
 * mongod từ chối handshake với lỗi:
 *   "Missing required sub-document 'driver' in the client metadata document"
 *
 * Cách khắc phục: truyền `runtimeAdapters.os` tường minh (dùng `require` đồng bộ).
 */
beforeAll(async () => {
  const uri = process.env.MONGO_TEST_URI;
  if (!uri) throw new Error('MONGO_TEST_URI chưa được set — globalSetup chưa chạy?');

  await mongoose.connect(uri, {
    runtimeAdapters: { os },
    serverSelectionTimeoutMS: 15000,
    dbName: 'smart-study-scanner-test',
  } as any);
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});
