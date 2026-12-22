import { applicationDisposer } from '../../src/bootstrap/disposeApplication';
import { deferred } from '../../test-support/testing/deferred';

test('concurrent graph owners await one ordered teardown, including native completion', async () => {
  const native=deferred<void>(), calls:string[]=[];
  const dispose=applicationDisposer([
    () => { calls.push('stop-worker'); },
    async () => { calls.push('stop-engine'); await native.promise; },
    () => { calls.push('close-database'); },
  ]);
  const first=dispose(), second=dispose();
  expect(second).toBe(first);
  await Promise.resolve(); await Promise.resolve();
  expect(calls).toEqual(['stop-worker','stop-engine']);
  native.resolve(); await first;
  expect(calls).toEqual(['stop-worker','stop-engine','close-database']);
  await dispose(); expect(calls).toHaveLength(3);
});

test('a failed resource does not skip later cleanup or expose its private cause', async () => {
  const close=jest.fn(), dispose=applicationDisposer([
    () => { throw new Error('private image path'); }, close,
    async () => { throw new Error('private SQLite path'); },
  ]);
  await expect(dispose()).rejects.toThrow('Library cleanup unavailable');
  expect(close).toHaveBeenCalledTimes(1);
  await expect(dispose()).rejects.toThrow('Library cleanup unavailable');
  expect(close).toHaveBeenCalledTimes(1);
});
