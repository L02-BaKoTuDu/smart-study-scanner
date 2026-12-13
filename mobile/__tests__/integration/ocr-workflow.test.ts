import { ProcessOcr, type OcrEngine, type OcrEngineError } from '../../src/features/ocr';
import type { OcrWorkPort } from '../../src/features/library';
import { ok, type Result } from '../../src/core/contracts/result';
import { FakeOcrEngine, type FakeStep } from '../../test-support/ocr/FakeOcrEngine';
import { InMemoryOcrWork } from '../../test-support/library/InMemoryOcrWork';
import { fixtureClaim, fixtureOwner } from '../../test-support/ocr/fixtures';
import { deferred } from '../../test-support/testing/deferred';

const active = { isCancelled: () => false };
function scenario(steps: readonly FakeStep[]) {
  const claim = fixtureClaim();
  const work = new InMemoryOcrWork([claim]);
  const engine = new FakeOcrEngine(new Map([[claim.image.key, steps]]));
  return { work, engine, claim, process: new ProcessOcr(engine, work) };
}
test.each([
  ['Hello, lecture', 'recognized', 'completed', 'Hello, lecture'],
  [' \n ', 'no_text', 'no_text', ''],
  ['', 'no_text', 'no_text', ''],
])('commits recognized/no-text outcomes only through the work port', async (text, outcome, state, stored) => {
  const { work, process, claim } = scenario([{ kind: 'success', text }]);
  await expect(process.runOnce(fixtureOwner, active)).resolves.toEqual({ kind: 'completed', outcome });
  expect(work.rows.get(claim.documentId)).toMatchObject({ state, outcome: { text: stored, engineId: 'fake', engineVersion: '1' } });
});
test('failure, explicit retry and success share the same document identity', async () => {
  const { work, process, claim } = scenario([{ kind: 'failure', code: 'RecognitionFailed' }, { kind: 'success', text: 'Recovered' }]);
  expect(await process.runOnce(fixtureOwner, active)).toEqual({ kind: 'failed', code: 'RecognitionFailed' });
  expect(await work.requeue(claim.documentId)).toEqual(ok(undefined));
  expect(await work.requeue(claim.documentId)).toEqual(ok(undefined));
  expect(await process.runOnce(fixtureOwner, active)).toEqual({ kind: 'completed', outcome: 'recognized' });
  expect(work.rows.size).toBe(1);
  expect(work.rows.get(claim.documentId)?.outcome?.text).toBe('Recovered');
  expect(await process.runOnce(fixtureOwner, active)).toEqual({ kind: 'idle' });
});
test('multiple documents are claimed independently, one operation per run', async () => {
  const a = fixtureClaim(1), b = fixtureClaim(2);
  const work = new InMemoryOcrWork([a, b]);
  const engine = new FakeOcrEngine(new Map([[a.image.key, [{ kind: 'success', text: 'A' }]], [b.image.key, [{ kind: 'success', text: 'B' }]]]));
  const process = new ProcessOcr(engine, work);
  await process.runOnce(fixtureOwner, active);
  expect(work.rows.get(b.documentId)?.state).toBe('pending');
  await process.runOnce(fixtureOwner, active);
  expect(engine.calls).toEqual([a.image.key, b.image.key]);
});
test.each(['delete', 'revision'] as const)('late result after %s is stale and cannot recreate/overwrite data', async (change) => {
  const completion = deferred<Result<{ text: string }, OcrEngineError>>();
  const started = deferred<void>();
  const { work, claim, process } = scenario([{ kind: 'deferred', result: completion.promise, started: () => started.resolve() }]);
  const pending = process.runOnce(fixtureOwner, active);
  await started.promise;
  if (change === 'delete') work.rows.delete(claim.documentId);
  else {
    const row = work.rows.get(claim.documentId)!;
    row.claim = { ...row.claim, imageRevision: 2 };
    row.state = 'pending';
  }
  completion.resolve(ok({ text: 'Stale result' }));
  await expect(pending).resolves.toEqual({ kind: 'stale' });
  expect(work.rows.get(claim.documentId)?.outcome).toBeUndefined();
  expect(work.rows.size).toBe(change === 'delete' ? 0 : 1);
});
test('cancellation does not create a terminal success/failure and leaves a recoverable claim', async () => {
  const completion = deferred<Result<{ text: string }, OcrEngineError>>();
  const started = deferred<void>();
  let cancelled = false;
  const { work, claim, process } = scenario([{ kind: 'deferred', result: completion.promise, started: () => started.resolve() }]);
  const pending = process.runOnce(fixtureOwner, { isCancelled: () => cancelled });
  await started.promise;
  cancelled = true;
  completion.resolve(ok({ text: 'Cancelled' }));
  expect(await pending).toEqual({ kind: 'cancelled' });
  expect(work.rows.get(claim.documentId)?.state).toBe('processing');
  expect(await work.recoverInterrupted(fixtureOwner)).toEqual(ok(0));
  expect(await work.recoverInterrupted('40000000-0000-4000-8000-000000000001')).toEqual(ok(1));
});
test('a persistence failure is not reported as recognition failure or completion', async () => {
  const { work, engine } = scenario([{ kind: 'success', text: 'Real outcome' }]);
  const finish = jest.spyOn(work, 'finish').mockRejectedValue(new Error('private-database-sentinel'));
  const fail = jest.spyOn(work, 'fail');
  expect(await new ProcessOcr(engine, work).runOnce(fixtureOwner, active)).toEqual({ kind: 'storage_error' });
  expect(finish).toHaveBeenCalledTimes(1);
  expect(fail).not.toHaveBeenCalled();
});
test('unexpected engine exceptions are reduced to a safe failure code', async () => {
  const { work } = scenario([]);
  const engine: OcrEngine = { descriptor: { id: 'test' }, recognize: async () => { throw new Error('private-path-title-sentinel'); } };
  const fail = jest.spyOn(work, 'fail');
  const result = await new ProcessOcr(engine, work).runOnce(fixtureOwner, active);
  expect(result).toEqual({ kind: 'failed', code: 'RecognitionFailed' });
  expect(fail.mock.calls[0][1]).toBe('RecognitionFailed');
  expect(JSON.stringify(result)).not.toContain('sentinel');
});
test('invalid owner/claim values never invoke the engine', async () => {
  const { work, engine, process } = scenario([{ kind: 'success', text: 'Not called' }]);
  expect(await process.runOnce('bad-owner', active)).toEqual({ kind: 'invalid_claim' });
  jest.spyOn(work, 'claimNext').mockResolvedValue(ok({ ...fixtureClaim(), imageRevision: 0 }));
  expect(await process.runOnce(fixtureOwner, active)).toEqual({ kind: 'invalid_claim' });
  expect(engine.calls).toEqual([]);
});
test('cancellation before claiming does not touch storage', async () => {
  const { work, process } = scenario([]);
  const claim = jest.spyOn(work, 'claimNext');
  expect(await process.runOnce(fixtureOwner, { isCancelled: () => true })).toEqual({ kind: 'cancelled' });
  expect(claim).not.toHaveBeenCalled();
});
test('storage/claim faults are safe and do not invoke native work', async () => {
  const { work, engine } = scenario([]);
  jest.spyOn(work, 'claimNext').mockRejectedValue(new Error('private SQL sentinel'));
  const port: OcrWorkPort = work;
  expect(await new ProcessOcr(engine, port).runOnce(fixtureOwner, active)).toEqual({ kind: 'storage_error' });
  expect(engine.calls).toEqual([]);
});
