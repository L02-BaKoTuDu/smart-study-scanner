import { ApplicationRuntime } from '../../src/bootstrap/ApplicationRuntime';
import { deferred } from '../../test-support/testing/deferred';

const settle=async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); };
test('effect replay creates one graph and disposes once only after the final owner releases',async () => {
  const dispose=jest.fn(async () => undefined), create=jest.fn(async () => ({ dispose })), runtime=new ApplicationRuntime(create);
  const release=runtime.acquire(); release(); const releaseAgain=runtime.acquire(); await settle();
  expect(create).toHaveBeenCalledTimes(1); expect(runtime.getSnapshot().kind).toBe('ready'); expect(dispose).not.toHaveBeenCalled();
  releaseAgain(); releaseAgain(); await settle(); expect(dispose).toHaveBeenCalledTimes(1);
});
test('failure offers a guarded retry without poisoning initialization',async () => {
  const create=jest.fn().mockRejectedValueOnce(new Error('private failure')).mockResolvedValueOnce({ dispose:jest.fn(async () => undefined) });
  const runtime=new ApplicationRuntime(create), release=runtime.acquire(); await settle();
  expect(runtime.getSnapshot()).toEqual({ kind:'error' }); runtime.retry(); runtime.retry(); await settle();
  expect(create).toHaveBeenCalledTimes(2); expect(runtime.getSnapshot().kind).toBe('ready'); release(); await settle();
});
test('unmount during startup closes the eventually created graph and publishes no stale ready state',async () => {
  const pending=deferred<{ dispose:() => Promise<void> }>(), disposed=deferred<void>(), dispose=jest.fn(async () => { disposed.resolve(); });
  const runtime=new ApplicationRuntime(() => pending.promise), listener=jest.fn(); runtime.subscribe(listener);
  const release=runtime.acquire(); release(); await settle(); pending.resolve({ dispose }); await disposed.promise;
  expect(dispose).toHaveBeenCalledTimes(1); expect(runtime.getSnapshot().kind).not.toBe('ready');
});
