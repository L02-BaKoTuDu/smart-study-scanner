import { assertVerificationTarget, verificationName, verificationPackage } from '../../test-support/native/verificationPolicy';
import { runOcrSmoke } from '../../test-support/native/runOcrSmoke';

test('accepts only the explicitly labelled isolated debug target', () => {
  expect(() => assertVerificationTarget({ development: true, applicationId: verificationPackage, name: verificationName })).not.toThrow();
});
test.each([
  { development: false, applicationId: verificationPackage, name: verificationName },
  { development: true, applicationId: 'com.smartstudyscanner.mobile', name: verificationName },
  { development: true, applicationId: verificationPackage, name: 'Smart Study Scanner' },
  { development: true },
])('rejects release, normal app identity and missing/incorrect labels', (target) => {
  expect(() => assertVerificationTarget(target)).toThrow('isolated debug target');
});
test('verification driver exercises real ProcessOcr with the test-only port and engine', async () => {
  await expect(runOcrSmoke()).resolves.toEqual({ passed: 3, total: 3 });
});
