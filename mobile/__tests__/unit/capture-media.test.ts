import { ExpoCaptureMedia } from '../../src/features/capture/data/ExpoCaptureMedia';
import type { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { launchImageLibraryAsync } from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import { deleted, files, resetFiles } from '../support/FakeFiles';

jest.mock('expo-file-system',()=>({ ...jest.requireActual('../support/FakeFiles'),Paths:{ cache:{ uri:'file:///cache/' },document:{ uri:'file:///private/' } } }));
jest.mock('expo-image-picker',()=>({ launchImageLibraryAsync:jest.fn() }));
jest.mock('expo-image-manipulator',()=>({ ImageManipulator:{ manipulate:jest.fn() },SaveFormat:{ PNG:'png' } }));
const draft={ kind:'draft' as const,key:'draft-fixture',width:100,height:80,mimeType:'image/png' as const };
function setup() {
  resetFiles();
  const release=jest.fn(),saved={ uri:'file:///cache/manipulated.png',width:100,height:80 };
  files.set(saved.uri,new Uint8Array([1]));
  const rendered={ saveAsync:jest.fn(async()=>saved),release:jest.fn() },context={ rotate:jest.fn(),crop:jest.fn(),renderAsync:jest.fn(async()=>rendered),release:jest.fn() };
  jest.mocked(ImageManipulator.manipulate).mockReturnValue(context as unknown as ReturnType<typeof ImageManipulator.manipulate>);
  const stage=jest.fn(async()=>draft),discardDraft=jest.fn(()=>true),lease=jest.fn(async()=>({ uri:'file:///private/draft.png',release }));
  const store={ stage,discardDraft,lease } as unknown as PrivateImageFiles;
  return { media:new ExpoCaptureMedia(store),stage,discardDraft,lease,release,context,rendered,saved };
}
test('system picker cancel allocates no draft and performs no transformation',async()=>{
  const s=setup(); jest.mocked(launchImageLibraryAsync).mockResolvedValue({ canceled:true,assets:null });
  expect(await s.media.pickGallery()).toEqual({ ok:true,value:null }); expect(s.stage).not.toHaveBeenCalled(); expect(ImageManipulator.manipulate).not.toHaveBeenCalled();
  expect(launchImageLibraryAsync).toHaveBeenCalledWith(expect.objectContaining({ mediaTypes:['images'],allowsMultipleSelection:false,allowsEditing:false,exif:false,base64:false }));
});
test('picker normalizes to a lossless private upright master without changing original or dimensions',async()=>{
  const s=setup(),uri='file:///gallery/original.jpg'; files.set(uri,new Uint8Array([5]));
  jest.mocked(launchImageLibraryAsync).mockResolvedValue({ canceled:false,assets:[{ uri,width:100,height:80 }] });
  expect(await s.media.pickGallery()).toEqual({ ok:true,value:draft });
  expect(s.rendered.saveAsync).toHaveBeenCalledWith({ format:SaveFormat.PNG,base64:false });
  expect(s.stage).toHaveBeenCalledWith(s.saved.uri,{ width:100,height:80,mimeType:'image/png' });
  expect(files.has(uri)).toBe(true); expect(deleted).toEqual([s.saved.uri]); expect(s.rendered.release).toHaveBeenCalledTimes(1); expect(s.context.release).toHaveBeenCalledTimes(1);
});
test.each([{ kind:'rotate' as const },{ kind:'crop' as const,rect:{ originX:1,originY:2,width:30,height:40 } }])('native %s operates under a lease and creates a new master',async action=>{
  const s=setup(); await s.media.transform(draft,action);
  expect(s.lease).toHaveBeenCalledWith(draft); expect(s.release).toHaveBeenCalledTimes(1);
  if(action.kind==='rotate') expect(s.context.rotate).toHaveBeenCalledWith(90); else expect(s.context.crop).toHaveBeenCalledWith(action.rect);
  expect(deleted).not.toContain('file:///private/draft.png'); expect(s.discardDraft).not.toHaveBeenCalled();
});
test('disk failure retains original and releases all native resources',async()=>{
  const s=setup(); s.stage.mockRejectedValueOnce(new Error('ENOSPC private URI sentinel'));
  expect(await s.media.transform(draft,{ kind:'rotate' })).toEqual({ ok:false,error:{ code:'StorageFull' } });
  expect(s.release).toHaveBeenCalledTimes(1); expect(s.context.release).toHaveBeenCalledTimes(1); expect(s.rendered.release).toHaveBeenCalledTimes(1); expect(deleted).toEqual([s.saved.uri]);
});
test('leased retired drafts are retried rather than deleted during render',async()=>{
  const s=setup(); s.discardDraft.mockReturnValueOnce(false);
  await s.media.discard(draft); expect(s.discardDraft).toHaveBeenCalledTimes(1); s.media.cleanup(); expect(s.discardDraft).toHaveBeenCalledTimes(2); s.media.cleanup(); expect(s.discardDraft).toHaveBeenCalledTimes(2);
});

test('batch picker limits selection, stages sequentially and reports storage-full partial progress',async()=>{
  const s=setup();
  const assets=[1,2,3].map(n=>({uri:`file:///gallery/${n}.png`,width:100,height:80}));
  jest.mocked(launchImageLibraryAsync).mockResolvedValue({canceled:false,assets});
  s.stage.mockResolvedValueOnce(draft).mockRejectedValueOnce(new Error('ENOSPC'));
  const result=await s.media.pickBatch(3);
  expect(launchImageLibraryAsync).toHaveBeenCalledWith(expect.objectContaining({allowsMultipleSelection:true,selectionLimit:3}));
  expect(result).toEqual({images:[draft],selected:3,error:'StorageFull'});
  expect(s.stage).toHaveBeenCalledTimes(2);
  expect(s.stage).toHaveBeenNthCalledWith(1,s.saved.uri,{width:100,height:80,mimeType:'image/png'},'batch');
  expect(s.rendered.release).toHaveBeenCalledTimes(2);
});
