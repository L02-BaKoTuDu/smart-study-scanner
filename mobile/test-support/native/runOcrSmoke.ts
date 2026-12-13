import { ProcessOcr } from '../../src/features/ocr';
import { InMemoryOcrWork } from '../library/InMemoryOcrWork';
import { FakeOcrEngine, type FakeStep } from '../ocr/FakeOcrEngine';
import { fixtureClaim, fixtureOwner } from '../ocr/fixtures';

export async function runOcrSmoke(): Promise<{ passed: number; total: number }> {
  const scripts: readonly { step: FakeStep; expected: string }[] = [
    { step: { kind: 'success', text: 'Controlled fixture' }, expected: 'completed' },
    { step: { kind: 'success', text: '' }, expected: 'no_text' },
    { step: { kind: 'failure', code: 'RecognitionFailed' }, expected: 'failed' },
  ];
  let passed = 0;
  for (const [index, script] of scripts.entries()) {
    const claim = fixtureClaim(index + 1);
    const work = new InMemoryOcrWork([claim]);
    const engine = new FakeOcrEngine(new Map([[claim.image.key, [script.step]]]));
    const result = await new ProcessOcr(engine, work).runOnce(fixtureOwner, { isCancelled: () => false });
    if (work.rows.get(claim.documentId)?.state !== script.expected || result.kind === 'storage_error') {
      throw new Error('OCR contract verification failed.');
    }
    passed += 1;
  }
  return { passed, total: scripts.length };
}
