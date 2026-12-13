import { ok, type Result } from '../../src/core/contracts/result';
import { isImageRef } from '../../src/core/contracts/images';
import { isUuid } from '../../src/core/contracts/ids';
import type { OcrEngineError } from '../../src/features/ocr';
import { FakeOcrEngine } from '../../test-support/ocr/FakeOcrEngine';
import { fixtureImage } from '../../test-support/ocr/fixtures';
import { deferred } from '../../test-support/testing/deferred';

const active = { isCancelled: () => false };
test.each(['Recognized text', '', ' \n '])('Fake returns the scripted text unchanged (%p)', async (text) => {
  const engine = new FakeOcrEngine(new Map([['fixture-image-1', [{ kind: 'success', text }]]]));
  await expect(engine.recognize({ image: fixtureImage(), script: 'latin' }, active)).resolves.toEqual(ok({ text }));
  expect(engine.calls).toEqual(['fixture-image-1']);
});
test('retry sequence is explicit, per image and exhausted rather than silently looped', async () => {
  const engine = new FakeOcrEngine(new Map([
    ['fixture-image-1', [{ kind: 'failure', code: 'RecognitionFailed' }, { kind: 'success', text: 'Recovered' }]],
    ['fixture-image-2', [{ kind: 'success', text: 'Independent' }]],
  ]));
  const recognize = (key: string) => engine.recognize({ image: fixtureImage(key), script: 'latin' }, active);
  expect(await recognize('fixture-image-1')).toEqual({ ok: false, error: { code: 'RecognitionFailed' } });
  expect(await recognize('fixture-image-2')).toEqual(ok({ text: 'Independent' }));
  expect(await recognize('fixture-image-1')).toEqual(ok({ text: 'Recovered' }));
  expect(await recognize('fixture-image-1')).toEqual({ ok: false, error: { code: 'Unavailable' } });
});
test('deferred completion/cancellation are controlled without timers', async () => {
  const completion = deferred<Result<{ text: string }, OcrEngineError>>();
  const started = deferred<void>();
  let cancelled = false;
  const engine = new FakeOcrEngine(new Map([['fixture-image-1', [{ kind: 'deferred', result: completion.promise, started: () => started.resolve() }]]]));
  const pending = engine.recognize({ image: fixtureImage(), script: 'latin' }, { isCancelled: () => cancelled });
  await started.promise;
  cancelled = true;
  completion.resolve(ok({ text: 'Discard this late result' }));
  await expect(pending).resolves.toEqual({ ok: false, error: { code: 'Unavailable' } });
});
test('cancelled requests do not consume a scripted attempt', async () => {
  const engine = new FakeOcrEngine(new Map([['fixture-image-1', [{ kind: 'success', text: 'Kept' }]]]));
  await engine.recognize({ image: fixtureImage(), script: 'latin' }, { isCancelled: () => true });
  expect(engine.calls).toEqual([]);
  await expect(engine.recognize({ image: fixtureImage(), script: 'latin' }, active)).resolves.toEqual(ok({ text: 'Kept' }));
});
test.each([
  { ...fixtureImage(), key: '../private' },
  { ...fixtureImage(), key: 'file:///private/image.png' },
  { ...fixtureImage(), width: 0 },
  { ...fixtureImage(), height: Infinity },
  { ...fixtureImage(), width: 1.5 },
])('rejects invalid image references before engine work', async (image) => {
  const engine = new FakeOcrEngine(new Map());
  expect(isImageRef(image, 'stored')).toBe(false);
  await expect(engine.recognize({ image, script: 'latin' }, active)).resolves.toEqual({ ok: false, error: { code: 'UnsupportedInput' } });
  expect(engine.calls).toEqual([]);
});
test('UUID validation is independent of native generators', () => {
  expect(isUuid('10000000-0000-4000-8000-000000000001')).toBe(true);
  for (const invalid of ['', 'database-id', '10000000-0000-0000-0000-000000000001', null]) expect(isUuid(invalid)).toBe(false);
});
