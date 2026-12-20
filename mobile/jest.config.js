module.exports = {
  preset: 'jest-expo',
  // Same locked SDK, CJS export for Jest's non-ESM runtime; production keeps Metro's RN export.
  moduleNameMapper: { '^@sentry/core$': '<rootDir>/node_modules/@sentry/core/build/cjs/index.js' },
  testMatch: ['**/__tests__/**/*.test.[jt]s?(x)'],
  testPathIgnorePatterns: ['/node_modules/', '/android/', '/ios/', '/tmp/', '/.verification/'],
  // Haste uses native separators on Windows; exclude the copied local module too.
  modulePathIgnorePatterns: ['[/\\\\]\\.verification[/\\\\]'],
  clearMocks: true,
  restoreMocks: true,
  // The upstream preset enables this for packages shipping no tests; this app must fail closed.
  passWithNoTests: false,
  maxWorkers: 2,
};
