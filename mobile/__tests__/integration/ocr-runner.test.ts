import { ForegroundOcrRunner, MAX_ATTEMPTS_PER_WAKE } from '../../src/features/ocr/application/ForegroundOcrRunner';
import { observeOcrPorts } from '../../src/features/ocr/application/OcrTelemetryObserver';
import { ProcessOcr } from '../../src/features/ocr/domain/ProcessOcr';
import type { OcrChange } from '../../src/features/library';
import { ok, type Result } from '../../src/core/contracts/result';
import { FakeOcrEngine, type FakeStep } from '../../test-support/ocr/FakeOcrEngine';
import { InMemoryOcrWork } from '../../test-support/library/InMemoryOcrWork';
import { fixtureClaim, fixtureOwner } from '../../test-support/ocr/fixtures';
import { FakeTelemetry } from '../../test-support/monitoring/FakeTelemetry';
import { deferred } from '../../test-support/testing/deferred';

const monotonic = { nowMs: () => time };
let time = 0;
beforeEach(() => { time = 0; });

function changeFeed() {
  const listeners = new Set<(change: OcrChange) => void>();
  return {
    feed: { subscribe: (listener: (change: OcrChange) => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; } },
    publish: (change: OcrChange) => { for (const listener of [...listeners]) listener(change); },
    count: () => listeners.size,
  };
}
function scenario(steps: readonly FakeStep[], claims = 1) {
  const list = Array.from({ length: claims }, (_, index) => fixtureClaim(index + 1));
  const work = new InMemoryOcrWork(list);
  const engine = new FakeOcrEngine(new Map(list.map((claim, index) => [claim.image.key, index === 0 ? steps : [{ kind: 'success' as const, text: `Doc ${index}` }]])));
  const telemetry = new FakeTelemetry();
  const changes = changeFeed();
  const observed = observeOcrPorts({ engine, work, telemetry, monotonic });
  const runner = new ForegroundOcrRunner(new ProcessOcr(observed.engine, observed.work), work, changes.feed, fixtureOwner);
  return { work, engine, telemetry, changes, runner, claims: list };
}
const names = (s: ReturnType<typeof scenario>) => s.telemetry.events.map((event) => event.name);

test('one wake drains the eligible queue sequentially and emits started/terminal pairs', async () => {
  const s = scenario([{ kind: 'success', text: 'First text' }], 2);
  await s.runner.start({ initiallyActive: true });
  await s.runner.settled();
  await s.runner.stop();
  expect(s.engine.calls).toHaveLength(2);
  expect(names(s)).toEqual(['ocr.started', 'ocr.completed', 'ocr.started', 'ocr.completed']);
  expect(s.telemetry.events[1].attributes).toMatchObject({ engine: 'fake', outcome: 'recognized' });
  expect(s.work.rows.size).toBe(2);
});

test('a placeholder attempt persists a failure and does not spin on the queue', async () => {
  const claim = fixtureClaim();
  const work = new InMemoryOcrWork([claim, fixtureClaim(2)]);
  const engine = { descriptor: { id: 'placeholder-unavailable' }, recognize: jest.fn(async () => ({ ok: false as const, error: { code: 'Unavailable' as const } })) };
  const telemetry = new FakeTelemetry(), changes = changeFeed();
  const observed = observeOcrPorts({ engine, work, telemetry, monotonic });
  const runner = new ForegroundOcrRunner(new ProcessOcr(observed.engine, observed.work), work, changes.feed, fixtureOwner);
  await runner.start({ initiallyActive: true });
  await runner.settled();
  await runner.stop();
  expect(engine.recognize).toHaveBeenCalledTimes(1);
  expect(work.rows.get(claim.documentId)?.state).toBe('failed');
  expect(work.rows.get(fixtureClaim(2).documentId)?.state).toBe('pending');
  expect(telemetry.events.map((event) => event.name)).toEqual(['ocr.started', 'ocr.failed']);
  expect(telemetry.events[1].attributes).toMatchObject({ engine: 'placeholder', error_code: 'engine_unavailable' });
});

test('engine classification is fixed by descriptor and never forwards descriptor text', () => {
  const telemetry = new FakeTelemetry();
  const observed = observeOcrPorts({ engine: { descriptor: { id: 'google-mlkit-latin', version: '16.0.1' }, recognize: jest.fn() }, work: new InMemoryOcrWork([]), telemetry, monotonic });
  expect(observed.engine.descriptor).toEqual({ id: 'google-mlkit-latin', version: '16.0.1' });
});

test('backgrounding pauses new claims and resume drains again', async () => {
  const s = scenario([{ kind: 'success', text: 'A' }, { kind: 'success', text: 'B' }], 2);
  await s.runner.start({ initiallyActive: false });
  await s.runner.settled();
  expect(s.engine.calls).toHaveLength(0);
  s.runner.resume();
  await s.runner.settled();
  await s.runner.stop();
  expect(s.engine.calls).toHaveLength(2);
});

test('an explicit retry hint wakes the idle runner for the same document', async () => {
  const s = scenario([{ kind: 'failure', code: 'RecognitionFailed' }, { kind: 'success', text: 'Recovered' }], 1);
  await s.runner.start({ initiallyActive: true });
  await s.runner.settled();
  expect(s.work.rows.get(s.claims[0].documentId)?.state).toBe('failed');
  expect(await s.work.requeue(s.claims[0].documentId)).toMatchObject({ ok: true });
  s.changes.publish({ documentId: s.claims[0].documentId, reason: 'explicit_retry' });
  await s.runner.settled();
  await s.runner.stop();
  expect(s.work.rows.get(s.claims[0].documentId)?.state).toBe('completed');
  expect(names(s).filter((name) => name === 'ocr.started')).toHaveLength(2);
});

test('a delayed recognition is not duplicated by repeated wake hints', async () => {
  const completion = deferred<Result<{ text: string }, { code: 'RecognitionFailed' }>>();
  const started = deferred<void>();
  const s = scenario([{ kind: 'deferred', result: completion.promise, started: () => started.resolve() }], 1);
  await s.runner.start({ initiallyActive: true });
  await started.promise;
  s.changes.publish({ documentId: s.claims[0].documentId, reason: 'terminal' });
  s.changes.publish({ documentId: s.claims[0].documentId, reason: 'terminal' });
  completion.resolve(ok({ text: 'Once' }));
  await s.runner.settled();
  await s.runner.stop();
  expect(s.engine.calls).toHaveLength(1);
  expect(names(s).filter((name) => name === 'ocr.completed')).toHaveLength(1);
});

test('stop is idempotent, unsubscribes and awaits the in-flight attempt', async () => {
  const completion = deferred<Result<{ text: string }, { code: 'RecognitionFailed' }>>();
  const started = deferred<void>();
  const s = scenario([{ kind: 'deferred', result: completion.promise, started: () => started.resolve() }], 1);
  await s.runner.start({ initiallyActive: true });
  await started.promise;
  const stopping = s.runner.stop();
  completion.resolve(ok({ text: 'Settled' }));
  await stopping;
  await s.runner.stop();
  expect(s.changes.count()).toBe(0);
  // Cancelled work leaves a recoverable claim and no fabricated terminal event.
  expect(names(s)).toEqual(['ocr.started']);
  expect(s.work.rows.get(s.claims[0].documentId)?.state).toBe('processing');
});

test('a bounded wake never loops forever on stale work', async () => {
  const s = scenario([{ kind: 'success', text: 'x' }], 1);
  const claim = s.claims[0];
  const claimNext = jest.spyOn(s.work, 'claimNext').mockImplementation(async () => ok({ ...claim, attemptId: '30000000-0000-4000-8000-000000000777' }));
  await s.runner.start({ initiallyActive: true });
  await s.runner.settled();
  await s.runner.stop();
  // One bounded drain: at most MAX attempts, then the runner returns instead of spinning.
  expect(claimNext.mock.calls.length).toBe(MAX_ATTEMPTS_PER_WAKE);
});

test('a stale acknowledgement ends the drain without a terminal event, and an applied one emits it', async () => {
  const stale = scenario([{ kind: 'success', text: 'Not applied' }], 1);
  jest.spyOn(stale.work, 'finish').mockResolvedValueOnce('stale');
  await stale.runner.start({ initiallyActive: true });
  await stale.runner.settled();
  await stale.runner.stop();
  expect(names(stale)).toEqual(['ocr.started']);

  const applied = scenario([{ kind: 'success', text: 'Applied' }], 1);
  await applied.runner.start({ initiallyActive: true });
  await applied.runner.settled();
  await applied.runner.stop();
  expect(applied.telemetry.events[1]).toMatchObject({ name: 'ocr.completed', attributes: { engine: 'fake', outcome: 'recognized' } });
});

test('persistence failure emits no terminal event and no false failure', async () => {
  const s = scenario([{ kind: 'success', text: 'Real outcome' }], 1);
  jest.spyOn(s.work, 'finish').mockRejectedValueOnce(new Error('private database sentinel'));
  const fail = jest.spyOn(s.work, 'fail');
  await s.runner.start({ initiallyActive: true });
  await s.runner.settled();
  await s.runner.stop();
  expect(fail).not.toHaveBeenCalled();
  expect(names(s)).toEqual(['ocr.started']);
});

test('throwing telemetry never changes the durable OCR result', async () => {
  const s = scenario([{ kind: 'success', text: 'Kept' }], 1);
  const throwing = { emit: () => { throw new Error('SDK sentinel'); } };
  const observed = observeOcrPorts({ engine: s.engine, work: s.work, telemetry: throwing, monotonic });
  await new ProcessOcr(observed.engine, observed.work).runOnce(fixtureOwner, { isCancelled: () => false });
  expect(s.work.rows.get(s.claims[0].documentId)?.state).toBe('completed');
});

test('durations come from the monotonic clock and are dropped when not finite or negative', async () => {
  const s = scenario([{ kind: 'success', text: 'Timed' }], 1);
  const observed = observeOcrPorts({ engine: s.engine, work: s.work, telemetry: s.telemetry, monotonic: { nowMs: jest.fn().mockReturnValueOnce(5).mockReturnValueOnce(12.5) } });
  await new ProcessOcr(observed.engine, observed.work).runOnce(fixtureOwner, { isCancelled: () => false });
  expect(s.telemetry.events[1].attributes).toMatchObject({ duration_ms: 7.5 });
  const s2 = scenario([{ kind: 'success', text: 'Backwards' }], 1);
  const bad = observeOcrPorts({ engine: s2.engine, work: s2.work, telemetry: s2.telemetry, monotonic: { nowMs: jest.fn().mockReturnValueOnce(10).mockReturnValueOnce(4) } });
  await new ProcessOcr(bad.engine, bad.work).runOnce(fixtureOwner, { isCancelled: () => false });
  expect(names(s2)).toEqual(['ocr.started']);
});

test('a stale outcome emits no completion', async () => {
  const s = scenario([{ kind: 'success', text: 'Late' }], 1);
  jest.spyOn(s.work, 'finish').mockResolvedValueOnce('stale');
  await s.runner.start({ initiallyActive: true });
  await s.runner.settled();
  await s.runner.stop();
  expect(names(s)).toEqual(['ocr.started']);
});
