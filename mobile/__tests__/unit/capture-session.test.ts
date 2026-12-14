import { CaptureSession } from '../../src/features/capture/domain/CaptureSession';
import type { CaptureMedia } from '../../src/features/capture';
import type { DocumentCommands, SaveInput } from '../../src/features/library';
import { err, ok } from '../../src/core/contracts/result';
import { deferred } from '../../test-support/testing/deferred';

const id='11111111-1111-4111-8111-111111111111';
const draft={ kind:'draft' as const,key:'22222222-2222-4222-8222-222222222222',width:20,height:30,mimeType:'image/png' as const };
const changed={ ...draft,key:'33333333-3333-4333-8333-333333333333',width:30,height:20 };
function setup() {
  const media:CaptureMedia={ pickGallery:jest.fn(async () => ok(draft)),transform:jest.fn(async () => ok(changed)),discard:jest.fn(async () => undefined) };
  const commands:DocumentCommands={ save:jest.fn(async (input:SaveInput) => ok({ disposition:'created' as const,document:{ ...input,image:{ ...input.image,kind:'stored' as const },imageBytes:128,imageRevision:1,capturedAt:input.capturedAt ?? null,createdAt:1,updatedAt:1,revision:1 } })),getSaveOutcome:jest.fn(async () => ok('absent' as const)) };
  return { media,commands,session:new CaptureSession(id,null,media,commands,() => 1000) };
}
test('Gallery cancel creates nothing and never touches Camera or Save',async () => {
  const s=setup(); jest.mocked(s.media.pickGallery).mockResolvedValue(ok(null));
  await s.session.pickGallery(); expect(s.session.getSnapshot().image).toBeNull(); expect(s.commands.save).not.toHaveBeenCalled(); await s.session.dispose(); expect(s.media.discard).not.toHaveBeenCalled();
});
test('change/rotate retains entered metadata, retires only the old private draft, and saves reviewed image',async () => {
  const s=setup(); await s.session.pickGallery(); s.session.setTitle('  Bài giảng  ');
  await s.session.transform({ kind:'rotate' });
  expect(s.media.discard).toHaveBeenCalledWith(draft); expect(s.session.getSnapshot()).toMatchObject({ image:changed,title:'  Bài giảng  ' });
  await s.session.save(); expect(s.commands.save).toHaveBeenCalledWith(expect.objectContaining({ image:changed,title:'Bài giảng',source:'gallery',id })); expect(s.session.getSnapshot().savedId).toBe(id);
  await s.session.dispose(); expect(s.media.discard).toHaveBeenCalledWith(changed);
});
test('Camera stamps capture date, retains source through crop, and Gallery replacement changes source',async () => {
  const s=setup(); await s.session.acceptCamera(async () => ok(draft)); await s.session.transform({ kind:'crop',rect:{ originX:0,originY:0,width:10,height:10 } });
  expect(s.session.getSnapshot()).toMatchObject({ source:'camera',capturedAt:1000 });
  await s.session.pickGallery(); expect(s.session.getSnapshot()).toMatchObject({ source:'gallery',capturedAt:undefined }); await s.session.dispose();
});
test.each(['','  ','x'.repeat(201),'A\0B'])('invalid title is shown only on Save and makes no write',async title => {
  const s=setup(); await s.session.pickGallery(); s.session.setTitle(title); expect(s.session.getSnapshot().error).toBeNull();
  await s.session.save(); expect(s.commands.save).not.toHaveBeenCalled(); expect(s.session.getSnapshot().error).toContain('1–200'); await s.session.dispose();
});
test('Unicode title counts code points and a confirmed failure preserves draft/metadata for retry',async () => {
  const s=setup(); await s.session.pickGallery(); s.session.setTitle('😀'.repeat(200));
  jest.mocked(s.commands.save).mockResolvedValueOnce(err({ code:'StorageFull' })); await s.session.save();
  expect(s.session.getSnapshot()).toMatchObject({ image:draft,title:'😀'.repeat(200),uncertain:false }); expect(s.media.discard).not.toHaveBeenCalled();
  await s.session.save(); expect(s.commands.save).toHaveBeenCalledTimes(2); expect(s.session.getSnapshot().savedId).toBe(id); await s.session.dispose();
});
test('ambiguous acknowledgement freezes exact identity; retry replays without accepting edited metadata or new image',async () => {
  const s=setup(); await s.session.pickGallery(); s.session.setTitle('Original');
  jest.mocked(s.commands.save).mockResolvedValueOnce(err({ code:'DatabaseUnavailable' })); jest.mocked(s.commands.getSaveOutcome).mockResolvedValue(err({ code:'DatabaseUnavailable' }));
  await s.session.save(); expect(s.session.getSnapshot().uncertain).toBe(true);
  s.session.setTitle('Changed'); await s.session.pickGallery(); await s.session.transform({ kind:'rotate' });
  expect(s.session.getSnapshot().title).toBe('Original'); expect(s.media.pickGallery).toHaveBeenCalledTimes(1); expect(s.media.transform).not.toHaveBeenCalled();
  await s.session.save(); expect(jest.mocked(s.commands.save).mock.calls[1][0]).toBe(jest.mocked(s.commands.save).mock.calls[0][0]); await s.session.dispose();
});
test('synchronous double Save shares the one in-flight execution; busy edits and late operations are blocked',async () => {
  const s=setup(); await s.session.pickGallery(); s.session.setTitle('One'); const pending=deferred<Awaited<ReturnType<DocumentCommands['save']>>>();
  jest.mocked(s.commands.save).mockReturnValueOnce(pending.promise); const a=s.session.save(),b=s.session.save(); s.session.setTitle('Two');
  expect(s.commands.save).toHaveBeenCalledTimes(1); expect(s.session.getSnapshot().title).toBe('One'); pending.resolve(err({ code:'StorageFull' })); await Promise.all([a,b]); await s.session.dispose(); await s.session.pickGallery(); expect(s.media.pickGallery).toHaveBeenCalledTimes(1);
});
test('failed transform and invalid crop preserve private original and never create documents',async () => {
  const s=setup(); await s.session.pickGallery(); await s.session.transform({ kind:'crop',rect:{ originX:19,originY:0,width:2,height:4 } }); expect(s.media.transform).not.toHaveBeenCalled();
  jest.mocked(s.media.transform).mockResolvedValue(err({ code:'FileUnavailable' })); await s.session.transform({ kind:'rotate' }); expect(s.session.getSnapshot().image).toBe(draft); expect(s.media.discard).not.toHaveBeenCalled(); expect(s.commands.save).not.toHaveBeenCalled(); await s.session.dispose();
});
test('a late acquired draft is discarded on dispose, never resurrecting an unmounted flow',async () => {
  const s=setup(),pending=deferred<Awaited<ReturnType<CaptureMedia['pickGallery']>>>(); jest.mocked(s.media.pickGallery).mockReturnValueOnce(pending.promise);
  const operation=s.session.pickGallery(),disposed=s.session.dispose(); pending.resolve(ok(draft)); await Promise.all([operation,disposed]); expect(s.media.discard).toHaveBeenCalledWith(draft); expect(s.commands.save).not.toHaveBeenCalled();
});
