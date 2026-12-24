/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/tests'],
  testMatch: ['**/*.test.ts'],
  globalSetup: '<rootDir>/tests/globalSetup.ts',
  globalTeardown: '<rootDir>/tests/globalSetup.ts',
  collectCoverageFrom: [
    'src/routes/**/*.ts',
    'src/services/**/*.ts',
    'src/utils/**/*.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 60,
      lines: 70,
      statements: 70,
    },
  },
  setupFilesAfterEnv: ['<rootDir>/tests/setup.ts'],
  testTimeout: 30000,
  /**
   * Chạy tuần tự (1 worker).
   *
   * Lý do: `mongodb-memory-server` được khởi động 1 lần ở `globalSetup` và chia sẻ cho
   * MỌI worker. `afterEach` trong `tests/setup.ts` xoá toàn bộ collection → khi chạy song
   * song, worker này xoá dữ liệu của worker kia → test fail ngẫu nhiên (ví dụ PUT subject
   * trả 500 do bản ghi đã bị worker khác xoá).
   *
   * Cách khắc phục thay thế (nếu muốn chạy song song): cấp database riêng cho từng worker
   * qua `process.env.JEST_WORKER_ID` trong `tests/setup.ts`.
   */
  maxWorkers: 1,
  /**
   * `mongodb-memory-server` giữ handle của tiến trình mongod con → Jest không tự thoát sau
   * khi test xong (đặc biệt trên Windows). `forceExit` đảm bảo CI không bị treo.
   */
  forceExit: true,
};
