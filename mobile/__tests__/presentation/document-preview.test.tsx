import { SafeAreaProvider } from 'react-native-safe-area-context';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { DocumentPreviewScreen } from '../../src/features/library/ui';
import type { LibraryQueries } from '../../src/features/library';
import { ok, err } from '../../src/core/contracts/result';
const metrics={ frame:{ x:0,y:0,width:400,height:800 },insets:{ top:24,bottom:24,left:0,right:0 } };
const image={ kind:'stored' as const,key:'saved-private-master',width:320,height:240,mimeType:'image/png' as const };
function setup() {
  const queries:LibraryQueries={ get:jest.fn(async()=>ok({ id:'saved-id',title:'Actual saved notes',subjectId:null,subjectName:null,image,imageBytes:128,imageRevision:1,source:'gallery' as const,capturedAt:null,createdAt:1000,updatedAt:1000,revision:1,ocrState:'pending' as const,ocrText:null })),list:jest.fn(),subjects:jest.fn(),uncategorizedCount:jest.fn() };
  return { id:'saved-id',queries,images:{ lease:jest.fn(async()=>ok({ uri:'file:///private/saved.png',release:jest.fn() })) },subscribe:jest.fn(()=>jest.fn()),onBack:jest.fn() };
}
test('Preview reads the saved ID and leases its actual image with honest OCR wording',async()=>{
  const s=setup(); const view=await render(<SafeAreaProvider initialMetrics={metrics}><DocumentPreviewScreen {...s} /></SafeAreaProvider>);
  expect(await screen.findByText('Actual saved notes · Uncategorized')).toBeVisible(); expect(s.queries.get).toHaveBeenCalledWith('saved-id'); expect(s.images.lease).toHaveBeenCalledWith(image);
  expect(screen.getByText('OCR unavailable')).toBeVisible(); expect(screen.queryByRole('button',{ name:/Zoom|Copy|Edit details/ })).toBeNull();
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
