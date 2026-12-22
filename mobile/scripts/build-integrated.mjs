import { buildInternalApk } from './build-candidate.mjs';
try { buildInternalApk(true); }
catch(error) { console.error('Integration build unavailable: '+(error instanceof Error?error.message:'unknown error'));process.exitCode=1; }
