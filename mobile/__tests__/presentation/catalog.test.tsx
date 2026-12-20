import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act,fireEvent,render,screen } from '@testing-library/react-native';
import { CatalogScreen } from '../../src/features/remote-catalog/ui';
import type { CatalogSource } from '../../src/features/remote-catalog';
import type { CatalogSubject,SubjectImporter } from '../../src/features/library';
import { err,ok } from '../../src/core/contracts/result';
import { deferred } from '../../test-support/testing/deferred';
const item:CatalogSubject={externalId:'111111111111111111111111',name:'Toán',code:'MATH',color:'#abcdef',description:'Sample'};
const frame={frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}};
function scene(source:CatalogSource,importer:SubjectImporter){return <SafeAreaProvider initialMetrics={frame}><CatalogScreen source={source} importer={importer} onBack={jest.fn()}/></SafeAreaProvider>;}
const importer=()=>({importSubjects:jest.fn<ReturnType<SubjectImporter['importSubjects']>,Parameters<SubjectImporter['importSubjects']>>(async()=>ok({imported:1,linked:0}))});
test('loading, selection, pending single commit and offline success feedback',async()=>{
  const pending=deferred<Awaited<ReturnType<SubjectImporter['importSubjects']>>>(),local=importer();local.importSubjects.mockReturnValue(pending.promise);
  const loading=deferred<Awaited<ReturnType<CatalogSource['load']>>>();
  await render(scene({load:()=>loading.promise},local));expect(screen.getByText('Loading sample subjects…')).toBeVisible();
  await act(()=>loading.resolve(ok([item])));await fireEvent.press(screen.getByRole('checkbox',{name:'Toán'}));
  await fireEvent.press(screen.getByRole('button',{name:'Import selected (1)'}));expect(screen.getByRole('button',{name:'Importing…'})).toBeDisabled();
  expect(screen.getByRole('button',{name:'Back to Subjects'})).toBeDisabled();expect(screen.getByRole('checkbox',{name:'Toán'})).toBeDisabled();expect(local.importSubjects).toHaveBeenCalledTimes(1);
  await act(()=>pending.resolve(ok({imported:1,linked:0})));expect(screen.getByText(/available offline/)).toBeVisible();expect(screen.getByRole('button',{name:'Import selected (0)'})).toBeDisabled();
},15000);
test('refresh failure retains stale data and failed import preserves selection for retry',async()=>{
  const load=jest.fn<ReturnType<CatalogSource['load']>,Parameters<CatalogSource['load']>>().mockResolvedValueOnce(ok([item])).mockResolvedValue(err('Offline'));
  const local:SubjectImporter={importSubjects:jest.fn().mockResolvedValueOnce(err({code:'StorageFull'})).mockResolvedValue(ok({imported:0,linked:0}))};
  await render(scene({load},local));await screen.findByText('Toán');
  await fireEvent.press(screen.getByRole('button',{name:'Refresh subjects'}));expect(await screen.findByText(/Check your connection/)).toBeVisible();expect(screen.getByRole('checkbox',{name:'Toán'})).toBeVisible();
  await fireEvent.press(screen.getByRole('checkbox',{name:'Toán'}));await fireEvent.press(screen.getByRole('button',{name:'Import selected (1)'}));
  expect(await screen.findByText(/Storage is full/)).toBeVisible();expect(screen.getByRole('checkbox',{name:'Toán'})).toBeChecked();
  await fireEvent.press(screen.getByRole('button',{name:'Import selected (1)'}));expect(await screen.findByText(/already available/)).toBeVisible();expect(local.importSubjects).toHaveBeenCalledTimes(2);
});
test('initial error offers retry and successful empty response disables import',async()=>{
  const load=jest.fn<ReturnType<CatalogSource['load']>,Parameters<CatalogSource['load']>>().mockResolvedValueOnce(err('Timeout')).mockResolvedValue(ok([]));
  await render(scene({load},importer()));expect(await screen.findByText(/took too long/)).toBeVisible();
  await fireEvent.press(screen.getByRole('button',{name:'Retry'}));expect(await screen.findByText('No sample subjects are available.')).toBeVisible();expect(screen.getByRole('button',{name:'Import selected (0)'})).toBeDisabled();
},15000);
test('source replacement aborts old request and stale completion cannot replace list',async()=>{
  const first=deferred<Awaited<ReturnType<CatalogSource['load']>>>(),old=jest.fn<ReturnType<CatalogSource['load']>,Parameters<CatalogSource['load']>>(()=>first.promise),local=importer();
  await render(scene({load:old},local));const signal=old.mock.calls[0][0];
  await screen.rerender(scene({load:async()=>ok([{...item,name:'Physics'}])},local));
  expect(await screen.findByText('Physics')).toBeVisible();expect(signal.aborted).toBe(true);
  await act(()=>first.resolve(ok([item])));expect(screen.queryByText('Toán')).toBeNull();
});
