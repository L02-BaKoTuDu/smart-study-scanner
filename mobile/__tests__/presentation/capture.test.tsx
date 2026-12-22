import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { CaptureScreen, type CaptureResource } from '../../src/features/capture/ui';
import { CaptureSession, type CaptureMedia } from '../../src/features/capture';
import type { DocumentCommands, LibraryQueries, SubjectCommands, SubjectQueries, SaveInput } from '../../src/features/library';
import { err, ok } from '../../src/core/contracts/result';

jest.mock('expo-camera',()=>({ CameraView:'CameraView' }));
const metrics={ frame:{ x:0,y:0,width:400,height:800 },insets:{ top:24,bottom:24,left:0,right:0 } };
const draft={ kind:'draft' as const,key:'22222222-2222-4222-8222-222222222222',width:20,height:30,mimeType:'image/png' as const };
const subject={ id:'33333333-3333-4333-8333-333333333333',displayName:'Geometry',normalizedName:'geometry',code:null,color:null,description:null,createdAt:1,updatedAt:1,revision:1,count:0 };
function setup() {
  const media:CaptureMedia={ pickGallery:jest.fn(async()=>ok(draft)),transform:jest.fn(async()=>ok(draft)),discard:jest.fn(async()=>undefined) };
  const commands:DocumentCommands={ save:jest.fn(async(input:SaveInput)=>ok({ disposition:'created' as const,document:{ ...input,image:{ ...input.image,kind:'stored' as const },capturedAt:input.capturedAt??null,imageBytes:128,imageRevision:1,createdAt:1,updatedAt:1,revision:1 } })),getSaveOutcome:jest.fn(async()=>ok('absent' as const)) };
  const session=new CaptureSession('11111111-1111-4111-8111-111111111111',null,media,commands,()=>1000);
  const resource:CaptureResource={ session,camera:{ permission:jest.fn(async()=>({ granted:false,canAskAgain:true })),request:jest.fn(async()=>({ granted:false,canAskAgain:true })),hasFlash:jest.fn(async()=>false) },importCamera:jest.fn(),dispose:()=>session.dispose() };
  const queries:LibraryQueries={ get:jest.fn(),list:jest.fn(),subjects:jest.fn(async()=>ok({ items:[subject],next:null })),search:jest.fn(),uncategorizedCount:jest.fn() };
  const subjectQueries:SubjectQueries={ get:jest.fn(async()=>ok(subject)) },subjects:SubjectCommands={ create:jest.fn(async()=>ok(subject)),rename:jest.fn(),delete:jest.fn() };
  const images={ lease:jest.fn(async()=>ok({ uri:'file:///private-fixture.png',release:jest.fn() })) },onCancel=jest.fn(),onSaved=jest.fn();
  return { resource,queries,subjectQueries,subjects,images,onCancel,onSaved,media,commands };
}
async function openSave(s:ReturnType<typeof setup>) {
  await render(<SafeAreaProvider initialMetrics={metrics}><CaptureScreen {...s} /></SafeAreaProvider>);
  await fireEvent.press(screen.getByRole('button',{ name:'Choose photo' }));
  await screen.findByText('Review Image'); await fireEvent.press(screen.getByRole('button',{ name:'Continue' }));
  await screen.findByLabelText('Document title');
}
test('Gallery review/save uses real session, no Camera request, delayed title validation and retained failed draft',async()=>{
  const s=setup(); jest.mocked(s.commands.save).mockResolvedValueOnce(err({ code:'StorageFull' }));
  await openSave(s); expect(s.resource.camera.permission).not.toHaveBeenCalled(); expect(s.resource.camera.request).not.toHaveBeenCalled();
  expect(screen.queryByText('Enter a title of 1–200 characters.')).toBeNull();
  await fireEvent.press(screen.getByRole('button',{ name:'Save document' }));
  expect(await screen.findByText('Enter a title of 1–200 characters.')).toBeVisible(); expect(s.commands.save).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Document title'),'My retained notes');
  await fireEvent.press(screen.getByRole('button',{ name:'Retry Save' }));
  expect(await screen.findByText('Storage is full. Free some space and retry Save.')).toBeVisible();
  expect(screen.getByLabelText('Document title')).toHaveDisplayValue('My retained notes'); expect(s.onSaved).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button',{ name:'Retry Save' }));
  expect(s.onSaved).toHaveBeenCalledWith('11111111-1111-4111-8111-111111111111'); expect(s.commands.save).toHaveBeenCalledTimes(2);
});
test('create subject selects the returned subject and preserves title before durable Save',async()=>{
  const s=setup(); await openSave(s);
  expect(screen.getByText('OCR runs after saving')).toBeVisible();
  expect(screen.queryByText('OCR unavailable')).toBeNull();
  expect(s.commands.save).not.toHaveBeenCalled();
  await fireEvent.changeText(screen.getByLabelText('Document title'),'Keep this title');
  await fireEvent.press(screen.getByRole('button',{ name:'+ Create subject' }));
  await fireEvent.changeText(screen.getByLabelText('Subject name'),'Geometry');
  await fireEvent.press(screen.getByRole('button',{ name:'Create subject' }));
  expect(await screen.findByRole('button',{ name:'Geometry' })).toBeVisible(); expect(screen.getByLabelText('Document title')).toHaveDisplayValue('Keep this title');
  await fireEvent.press(screen.getByRole('button',{ name:'Save document' }));
  expect(s.commands.save).toHaveBeenCalledWith(expect.objectContaining({ subjectId:subject.id,title:'Keep this title',source:'gallery' }));
});
test('picker cancel remains on source selection, Cancel returns to origin with no write',async()=>{
  const s=setup(); jest.mocked(s.media.pickGallery).mockResolvedValueOnce(ok(null));
  await render(<SafeAreaProvider initialMetrics={metrics}><CaptureScreen {...s} /></SafeAreaProvider>);
  await fireEvent.press(screen.getByRole('button',{ name:'Choose photo' }));
  expect(screen.queryByText('Review Image')).toBeNull(); await fireEvent.press(screen.getByRole('button',{ name:'Cancel' }));
  expect(s.onCancel).toHaveBeenCalledTimes(1); expect(s.commands.save).not.toHaveBeenCalled();
});
test('Camera permission is requested only by explicit action; denied Camera retains independent Gallery fallback',async()=>{
  const s=setup(); await render(<SafeAreaProvider initialMetrics={metrics}><CaptureScreen {...s} /></SafeAreaProvider>);
  expect(s.resource.camera.permission).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button',{ name:'Take a photo' }));
  await screen.findByRole('button',{ name:'Allow camera' }); expect(s.resource.camera.request).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole('button',{ name:'Allow camera' })); expect(s.resource.camera.request).toHaveBeenCalledTimes(1);
  expect(screen.getByRole('button',{ name:'Flash unavailable' })).toBeDisabled();
  await fireEvent.press(screen.getByRole('button',{ name:'Choose photo instead' }));
  await screen.findByText('Review Image'); expect(s.media.pickGallery).toHaveBeenCalledTimes(1);
});
test('unknown Save locks metadata and retries original frozen intent without early navigation',async()=>{
  const s=setup(); jest.mocked(s.commands.save).mockResolvedValueOnce(err({ code:'DatabaseUnavailable' })); jest.mocked(s.commands.getSaveOutcome).mockResolvedValue(err({ code:'DatabaseUnavailable' }));
  await openSave(s); await fireEvent.changeText(screen.getByLabelText('Document title'),'Original'); await fireEvent.press(screen.getByRole('button',{ name:'Save document' }));
  await screen.findByText(/Save outcome is not confirmed/); expect(screen.getByLabelText('Document title')).toBeDisabled(); expect(s.onSaved).not.toHaveBeenCalled();
  await act(async()=>s.resource.session.setTitle('Wrong'));
  await fireEvent.press(screen.getByRole('button',{ name:'Retry Save' }));
  expect(jest.mocked(s.commands.save).mock.calls[1][0]).toBe(jest.mocked(s.commands.save).mock.calls[0][0]); expect(s.onSaved).toHaveBeenCalledTimes(1);
});
