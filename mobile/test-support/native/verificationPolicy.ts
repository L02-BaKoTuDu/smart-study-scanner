export const verificationPackage = 'com.smartstudyscanner.mobile.test';
export const verificationName = 'Smart Study Scanner (Verification)';
export function assertVerificationTarget(input: { development: boolean; applicationId?: string; name?: string }) {
  if (!input.development || input.applicationId !== verificationPackage || input.name !== verificationName) {
    throw new Error('Verification requires the isolated debug target.');
  }
}
