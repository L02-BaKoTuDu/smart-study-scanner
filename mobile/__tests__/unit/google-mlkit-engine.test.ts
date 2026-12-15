import { GoogleMlKitOcrEngine, type NativeTextRecognizer } from '../../src/features/ocr/data/GoogleMlKitOcrEngine';
import { createMlKitOcrModule } from '../../src/features/ocr/production-module';
import { fixtureClaim } from '../../test-support/ocr/fixtures';
import { deferred } from '../../test-support/testing/deferred';

const input = { image: fixtureClaim().image, script: 'latin' as const };
const active = { isCancelled: () => false };
function scenario(native: NativeTextRecognizer = { recognize: jest.fn(async () => 'Fixture text') }) {
  const release = jest.fn();
  const reader = { lease: jest.fn(async () => ({ uri: 'file:///private/generated.png', release })) };
  const load = jest.fn(() => native);
  return { reader, release, load, native, engine: new GoogleMlKitOcrEngine(reader, load) };
}

test('construction is lazy; recognition passes only a resolved private URI and releases it', async () => {
  const { engine, reader, load, native, release } = scenario();
  expect(load).not.toHaveBeenCalled();
  expect(engine.descriptor).toEqual({ id: 'google-mlkit-latin', version: '16.0.1' });
  expect(await engine.recognize(input, active)).toEqual({ ok: true, value: { text: 'Fixture text' } });
  expect(reader.lease).toHaveBeenCalledWith(input.image);
  expect(native.recognize).toHaveBeenCalledWith('file:///private/generated.png');
  expect(release).toHaveBeenCalledTimes(1);
});

test.each(['', ' \n '])('valid empty/whitespace text is retained for Domain no-text classification', async (text) => {
  const { engine, release } = scenario({ recognize: jest.fn(async () => text) });
  expect(await engine.recognize(input, active)).toEqual({ ok: true, value: { text } });
  expect(release).toHaveBeenCalledTimes(1);
});

test.each([
  ['UnsupportedInput', 'UnsupportedInput'], ['Unavailable', 'Unavailable'],
  ['FileUnavailable', 'UnsupportedInput'], ['untrusted', 'RecognitionFailed'],
])('native/reader errors reduce safe code %s without payload leakage', async (code, expected) => {
  const { engine, release } = scenario({ recognize: jest.fn(async () => { throw Object.assign(new Error('private/path/text-sentinel'), { code }); }) });
  const result = await engine.recognize(input, active);
  expect(result).toEqual({ ok: false, error: { code: expected } });
  expect(JSON.stringify(result)).not.toContain('sentinel');
  expect(release).toHaveBeenCalledTimes(1);
});

test('missing module becomes Unavailable and releases the acquired reader', async () => {
  const release = jest.fn();
  const engine = new GoogleMlKitOcrEngine({ lease: async () => ({ uri: 'file:///private/image.png', release }) }, () => { throw new Error('Module missing: private sentinel'); });
  expect(await engine.recognize(input, active)).toEqual({ ok: false, error: { code: 'Unavailable' } });
  expect(release).toHaveBeenCalledTimes(1);
});

test('invalid/oversized image is rejected before acquiring a file or native client', async () => {
  const { engine, reader, load } = scenario();
  expect(await engine.recognize({ ...input, image: { ...input.image, key: '../outside' } }, active)).toEqual({ ok: false, error: { code: 'UnsupportedInput' } });
  expect(await engine.recognize({ ...input, image: { ...input.image, width: 5000, height: 5000 } }, active)).toEqual({ ok: false, error: { code: 'UnsupportedInput' } });
  expect(reader.lease).not.toHaveBeenCalled(); expect(load).not.toHaveBeenCalled();
});

test('controlled cancellation after native work discards text and releases the lease', async () => {
  const completion = deferred<string>();
  const started = deferred<void>();
  const { engine, release } = scenario({ recognize: async () => { started.resolve(); return completion.promise; } });
  let cancelled = false;
  const result = engine.recognize(input, { isCancelled: () => cancelled });
  await started.promise;
  cancelled = true; completion.resolve('must not escape');
  expect(await result).toEqual({ ok: false, error: { code: 'Unavailable' } });
  expect(release).toHaveBeenCalledTimes(1);
});

test('dispose waits for in-flight work; concurrent and later requests cannot create native work', async () => {
  const completion = deferred<string>(); const started = deferred<void>();
  const native = { recognize: jest.fn(async () => { started.resolve(); return completion.promise; }) };
  const { engine, release } = scenario(native);
  const first = engine.recognize(input, active);
  await started.promise;
  expect(await engine.recognize(input, active)).toEqual({ ok: false, error: { code: 'Unavailable' } });
  let disposed = false;
  const disposal = engine.dispose().then(() => { disposed = true; });
  await Promise.resolve(); expect(disposed).toBe(false);
  completion.resolve('late text');
  expect(await first).toEqual({ ok: false, error: { code: 'Unavailable' } });
  await disposal;
  expect(release).toHaveBeenCalledTimes(1);
  expect(await engine.recognize(input, active)).toEqual({ ok: false, error: { code: 'Unavailable' } });
  expect(native.recognize).toHaveBeenCalledTimes(1);
});

test('malformed native success never becomes fabricated text', async () => {
  const { engine, release } = scenario({ recognize: async () => ({ private: 'sentinel' }) });
  expect(await engine.recognize(input, active)).toEqual({ ok: false, error: { code: 'RecognitionFailed' } });
  expect(release).toHaveBeenCalledTimes(1);
});

test('a cancelled request never leases the image or loads the native client', async () => {
  const { engine, reader, load } = scenario();
  expect(await engine.recognize(input, { isCancelled: () => true })).toEqual({ ok: false, error: { code: 'Unavailable' } });
  expect(reader.lease).not.toHaveBeenCalled(); expect(load).not.toHaveBeenCalled();
});

test('a non-latin script is rejected before any file or native work', async () => {
  const { engine, reader, load } = scenario();
  expect(await engine.recognize({ ...input, script: 'han' as never }, active)).toEqual({ ok: false, error: { code: 'UnsupportedInput' } });
  expect(reader.lease).not.toHaveBeenCalled(); expect(load).not.toHaveBeenCalled();
});

test('a failed native call releases the lease and a later call still succeeds', async () => {
  const release = jest.fn();
  const recognize = jest.fn().mockRejectedValueOnce(Object.assign(new Error('boom'), { code: 'RecognitionFailed' }))
    .mockResolvedValueOnce('Second attempt text');
  const engine = new GoogleMlKitOcrEngine({ lease: async () => ({ uri: 'file:///private/image.png', release }) }, () => ({ recognize }));
  expect(await engine.recognize(input, active)).toEqual({ ok: false, error: { code: 'RecognitionFailed' } });
  expect(release).toHaveBeenCalledTimes(1);
  expect(await engine.recognize(input, active)).toEqual({ ok: true, value: { text: 'Second attempt text' } });
  expect(release).toHaveBeenCalledTimes(2);
});

test('a reader lease failure is a safe UnsupportedInput without a native call', async () => {
  const load = jest.fn();
  const engine = new GoogleMlKitOcrEngine({ lease: async () => { throw Object.assign(new Error('private/path'), { code: 'FileUnavailable' }); } }, load);
  const result = await engine.recognize(input, active);
  expect(result).toEqual({ ok: false, error: { code: 'UnsupportedInput' } });
  expect(JSON.stringify(result)).not.toContain('private/path');
  expect(load).not.toHaveBeenCalled();
});

test('dispose is idempotent and repeat calls stay Unavailable', async () => {
  const { engine, release } = scenario();
  expect(await engine.recognize(input, active)).toEqual({ ok: true, value: { text: 'Fixture text' } });
  await engine.dispose();
  await engine.dispose();
  expect(await engine.recognize(input, active)).toEqual({ ok: false, error: { code: 'Unavailable' } });
  expect(release).toHaveBeenCalledTimes(1);
});

test('the production factory injects the caller reader and disposes the engine', async () => {
  const release = jest.fn();
  const reader = { lease: jest.fn(async () => ({ uri: 'file:///private/generated.png', release })) };
  const module = createMlKitOcrModule(reader);
  expect(module.engine.descriptor).toEqual({ id: 'google-mlkit-latin', version: '16.0.1' });
  expect(reader.lease).not.toHaveBeenCalled();
  await module.dispose();
  await module.dispose();
  expect(await module.engine.recognize(input, active)).toEqual({ ok: false, error: { code: 'Unavailable' } });
});
