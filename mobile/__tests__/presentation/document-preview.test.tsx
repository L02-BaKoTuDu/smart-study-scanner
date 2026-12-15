import 'react-native-gesture-handler/jestSetup';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { DocumentPreviewScreen } from '../../src/features/library/ui';
import type { LibraryQueries } from '../../src/features/library';
import { ok, err } from '../../src/core/contracts/result';
const metrics={ frame:{ x:0,y:0,width:400,height:800 },insets:{ top:24,bottom:24,left:0,right:0 } };
const image={ kind:'stored' as const,key:'saved-private-master',width:320,height:240,mimeType:'image/png' as const };
function setup() {
  const queries:LibraryQueries={ get:jest.fn(async()=>ok({ id:'saved-id',title:'Actual saved notes',subjectId:null,subjectName:null,image,imageBytes:128,imageRevision:1,source:'gallery' as const,capturedAt:null,createdAt:1000,updatedAt:1000,revision:1,ocrState:'pending' as const,ocrText:null })),list:jest.fn(),subjects:jest.fn(),search:jest.fn(),uncategorizedCount:jest.fn() };
  return { id:'saved-id',queries,images:{ lease:jest.fn(async()=>ok({ uri:'file:///private/saved.png',release:jest.fn() })) },subscribe:jest.fn(()=>jest.fn()),onBack:jest.fn() };
}
test('Preview reads the saved ID and leases its actual image with honest OCR wording',async()=>{
  const s=setup(); const view=await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} /></SafeAreaProvider>);
  expect(await screen.findByText('Actual saved notes · Uncategorized')).toBeVisible(); expect(s.queries.get).toHaveBeenCalledWith('saved-id'); expect(s.images.lease).toHaveBeenCalledWith(image);
  expect(screen.getByText('OCR unavailable')).toBeVisible();
  expect(screen.queryByRole('button',{ name:/Copy|Edit details/ })).toBeNull();
  await fireEvent.press(screen.getByRole('button',{ name:'Zoom photo' }));
  expect(screen.getByRole('header',{ name:'Zoom photo' })).toBeVisible();
  await fireEvent.press(screen.getByRole('button',{ name:'Back to Preview' }));
  await fireEvent.press(screen.getByRole('button',{ name:'Back to documents' })); expect(s.onBack).toHaveBeenCalledTimes(1); await view.unmount();
});
test('Preview handles unreadable and deleted rows using safe retry/missing states',async()=>{
  const s=setup(); jest.mocked(s.queries.get).mockResolvedValueOnce(err({ code:'DatabaseUnavailable' })).mockResolvedValueOnce(err({ code:'NotFound' }));
  await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} /></SafeAreaProvider>);
  await screen.findByText("Couldn't open document"); await fireEvent.press(screen.getByRole('button',{ name:'Try again' }));
  expect(await screen.findByText('Document not found')).toBeVisible(); expect(s.images.lease).not.toHaveBeenCalled();
});

test('an existing persisted text outcome stays visible without invoking the unavailable engine',async()=>{
  const s=setup(),result=await s.queries.get(s.id); if(!result.ok) throw new Error('Expected fixture');
  jest.mocked(s.queries.get).mockResolvedValue(ok({ ...result.value,ocrState:'completed',ocrText:'Previously stored synthetic text' }));
  await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} /></SafeAreaProvider>);
  expect(await screen.findByText('Previously stored synthetic text')).toBeVisible();
  expect(screen.getByText('OCR completed')).toBeVisible(); expect(screen.queryByText('OCR unavailable')).toBeNull();
});

test('Preview expands full OCR text and reports clipboard success or failure from the injected port', async () => {
  const s = setup(), prior = await s.queries.get(s.id);
  if (!prior.ok) throw new Error('Missing fixture');
  const text = 'Điện tử\nOne\nTwo\nThree\nLast line';
  jest.mocked(s.queries.get).mockResolvedValue(ok({ ...prior.value, ocrState: 'completed', ocrText: text }));
  const copyText = jest.fn().mockResolvedValueOnce(false).mockResolvedValueOnce(true);
  await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} copyText={copyText} /></SafeAreaProvider>);
  await fireEvent.press(await screen.findByRole('button', { name: 'Show full text' }));
  expect(screen.getByRole('button', { name: 'Collapse text' })).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Copy text' }));
  expect(await screen.findByText('Could not copy text. Try again.')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Copy text' }));
  expect(await screen.findByText('Copied text.')).toBeVisible();
  expect(copyText).toHaveBeenNthCalledWith(2, text);
});

test('metadata Cancel and delete Cancel preserve the document, and a failed edit retains the draft', async () => {
  const s = setup();
  const management = { edit: jest.fn(async () => err({ code: 'Conflict' as const })), delete: jest.fn(async () => ok(undefined)) };
  await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} management={management} /></SafeAreaProvider>);
  await fireEvent.press(await screen.findByRole('button', { name: 'Edit details' }));
  await fireEvent.changeText(screen.getByLabelText('Document title'), 'New draft');
  await fireEvent.press(screen.getByRole('button', { name: 'Save changes' }));
  expect(await screen.findByText(/This document changed/)).toBeVisible();
  expect(screen.getByDisplayValue('New draft')).toBeVisible();
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Document options' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Delete document' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  expect(management.delete).not.toHaveBeenCalled();
  expect(screen.getByText('Actual saved notes · Uncategorized')).toBeVisible();
});

test('a failed OCR offers Retry, reports only the accepted requeue, and keeps the saved image openable',async()=>{
  const s=setup(),result=await s.queries.get(s.id); if(!result.ok) throw new Error('Expected fixture');
  jest.mocked(s.queries.get).mockResolvedValue(ok({ ...result.value,ocrState:'failed',ocrText:null }));
  const retry=jest.fn(async()=>ok(undefined));
  await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} onRetryOcr={retry} /></SafeAreaProvider>);
  // The saved original is still leased while OCR is in a failed state.
  expect(await screen.findByText('OCR failed')).toBeVisible(); expect(s.images.lease).toHaveBeenCalledWith(image);
  await fireEvent.press(screen.getByRole('button',{ name:'Retry OCR' }));
  expect(retry).toHaveBeenCalledWith('saved-id');
  expect(await screen.findByText(/Retry queued/)).toBeVisible();
});

test('a rejected retry is reported without claiming text will appear',async()=>{
  const s=setup(),result=await s.queries.get(s.id); if(!result.ok) throw new Error('Expected fixture');
  jest.mocked(s.queries.get).mockResolvedValue(ok({ ...result.value,ocrState:'no_text',ocrText:'' }));
  const retry=jest.fn(async()=>err({ code:'Conflict' as const }));
  await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} onRetryOcr={retry} /></SafeAreaProvider>);
  await fireEvent.press(await screen.findByRole('button',{ name:'Try OCR again' }));
  expect(await screen.findByText(/Retry was not accepted/)).toBeVisible();
});

test('a pending document shows no retry action',async()=>{
  const s=setup();
  await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} onRetryOcr={jest.fn()} /></SafeAreaProvider>);
  await screen.findByText('OCR unavailable');
  expect(screen.queryByRole('button',{ name:/Retry OCR|Try OCR again/ })).toBeNull();
});
