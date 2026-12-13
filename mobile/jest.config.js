module.exports = {
  preset: 'jest-expo',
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
