import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { createPrivateImageStore } from '../../src/features/library/data/PrivateImageStore';
import { deleted, fault, files, handles, resetFiles } from '../support/FakeFiles';
import { deferred } from '../../test-support/testing/deferred';

jest.mock('expo-file-system', () => jest.requireActual('../support/FakeFiles'));
const source = 'file:///gallery-original.png';
const png = new Uint8Array([137,80,78,71,13,10,26,10,0,0,0,0]);
const info = { width: 1, height: 1, mimeType: 'image/png' as const };
const id = '11111111-1111-4111-8111-111111111111';
let counter: number;
const ids = { next: () => `00000000-0000-4000-8000-${String(++counter).padStart(12, '0')}` };
let images: PrivateImageFiles;
beforeEach(() => {
  resetFiles(); counter = 0; files.set(source, png);
  images = new PrivateImageFiles(ids, 'verification-files', async () => ({ width: 1, height: 1 }));
});

test('staging/promoting copies immutable bytes, preserves original and reuses same final', async () => {
  const draft = await images.stage(source, info);
  const promotion = await images.promote(draft, id, 1);
  const retry = await images.promote(draft, id, 1);
  expect(retry.image).toEqual(promotion.image);
  expect(promotion.bytes).toBe(png.length);
  const lease = await images.lease(promotion.image);
  expect(files.get(lease.uri)).toEqual(png);
  expect(files.get(source)).toEqual(png);
  expect(deleted).not.toContain(source);
  expect(handles.opened).toBe(handles.closed);
  lease.release(); promotion.release(); retry.release();
});

test('promotion lease and reader lease block GC; committed reference blocks deletion', async () => {
  const draft = await images.stage(source, info);
  const promotion = await images.promote(draft, id, 1);
  expect(await images.removeStored(promotion.image, async () => false)).toBe(false);
  promotion.release(); promotion.release();
  const lease = await images.lease(promotion.image);
  expect(await images.removeStored(promotion.image, async () => false)).toBe(false);
  lease.release();
  expect(await images.removeStored(promotion.image, async () => true)).toBe(false);
  expect(await images.removeStored(promotion.image, async () => false)).toBe(true);
  await expect(images.lease(promotion.image)).rejects.toMatchObject({ code: 'FileUnavailable' });
  expect(files.has(source)).toBe(true);
});

test('GC rechecks a lease acquired while its reference query is pending', async () => {
  const promotion = await images.promote(await images.stage(source, info), id, 1);
  promotion.release();
  const query = deferred<boolean>();
  const removing = images.removeStored(promotion.image, () => query.promise);
  const reader = await images.lease(promotion.image);
  query.resolve(false);
  expect(await removing).toBe(false);
  reader.release();
});

test.each(['copy', 'move', 'read'] as const)('failure at %s keeps source and closes file handles', async (operation) => {
  fault.operation = operation;
  await expect(images.stage(source, info)).rejects.toMatchObject({ code: 'FileUnavailable' });
  expect(files.has(source)).toBe(true);
  expect([...files.keys()].some((key) => key.endsWith('.part'))).toBe(false);
  expect(handles.opened).toBe(handles.closed);
});

test('ambiguous move failure leaves finalized bytes for bounded reconciliation', async () => {
  const draft = await images.stage(source, info);
  fault.operation = 'move'; fault.after = true;
  await expect(images.promote(draft, id, 1)).rejects.toMatchObject({ code: 'FileUnavailable' });
  fault.operation = undefined;
  const recovered = await images.promote(draft, id, 1);
  const lease = await images.lease(recovered.image);
  expect(lease.uri).toContain('/images/');
  lease.release();
  expect(files.has(source)).toBe(true);
  recovered.release();
});

test('low storage is reduced to a safe code without leaking native path/message', async () => {
  const draft = await images.stage(source, info);
  fault.operation = 'copy'; fault.error = new Error('ENOSPC private/path/content-sentinel');
  const result = await createPrivateImageStore(images).finalize(draft, id, 1);
  expect(result).toEqual({ ok: false, error: { code: 'StorageFull' } });
  expect(JSON.stringify(result)).not.toContain('sentinel');
});

test('path traversal, remote input, invalid dimensions and mismatched MIME are rejected', async () => {
  expect(() => new PrivateImageFiles(ids, '../outside')).toThrow('InvalidImage');
  await expect(images.stage('https://example.invalid/image.png', info)).rejects.toMatchObject({ code: 'InvalidImage' });
  await expect(images.stage(source, { ...info, width: 0 })).rejects.toMatchObject({ code: 'InvalidImage' });
  await expect(images.stage(source, { ...info, mimeType: 'image/jpeg' })).rejects.toMatchObject({ code: 'InvalidImage' });
  await expect(images.lease({ ...info, kind: 'stored', key: '../../gallery-original' })).rejects.toMatchObject({ code: 'InvalidImage' });
  await expect(images.lease(JSON.parse('{"kind":"other","key":"safe","width":1,"height":1,"mimeType":"image/png"}'))).rejects.toMatchObject({ code: 'InvalidImage' });
  const wrongSize = new PrivateImageFiles(ids, 'verification-size', async () => ({ width: 2, height: 1 }));
  await expect(wrongSize.stage(source, info)).rejects.toMatchObject({ code: 'InvalidImage' });
});

test('cleanup removes only bounded old generated parts inside owned roots', async () => {
  files.set('file:///private/verification-files/drafts/old_one.part', png);
  files.set('file:///private/verification-files/images/old_two.part', png);
  files.set('file:///private/verification-files/images/keep.png', png);
  files.set('file:///outside.part', png);
  expect(images.cleanupParts(2, 1)).toBe(1);
  expect(images.cleanupParts(2, 1)).toBe(1);
  expect(files.has('file:///outside.part')).toBe(true);
  expect(files.has('file:///private/verification-files/images/keep.png')).toBe(true);
  expect(() => images.cleanupParts(2, 0)).toThrow('InvalidImage');
});

test('batch draft sweep preserves retained images, active leases and unrelated single drafts', async () => {
  const single = await images.stage(source, info);
  const retained = await images.stage(source, info, 'batch');
  const abandoned = await images.stage(source, info, 'batch');
  const leased = await images.stage(source, info, 'batch');
  const held = await images.lease(leased);
  images.collectBatchDrafts(new Set([retained.key]));
  await expect(images.lease(abandoned)).rejects.toMatchObject({code:'FileUnavailable'});
  expect(files.has(held.uri)).toBe(true);
  held.release();
  images.collectBatchDrafts(new Set([retained.key]));
  await expect(images.lease(leased)).rejects.toMatchObject({code:'FileUnavailable'});
  const keep = await images.lease(retained), ordinary = await images.lease(single);
  expect(files.has(keep.uri)).toBe(true);
  expect(files.has(ordinary.uri)).toBe(true);
  expect(files.has(source)).toBe(true);
  keep.release(); ordinary.release();
});
