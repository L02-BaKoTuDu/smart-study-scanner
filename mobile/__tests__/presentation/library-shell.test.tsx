import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { LibraryScreen } from '../../src/features/library/presentation/LibraryScreen';
import { SubjectsScreen } from '../../src/features/library/presentation/SubjectsScreen';
import type { LibraryQueries } from '../../src/features/library';
import { err, ok } from '../../src/core/contracts/result';

const metrics={ frame:{ x:0,y:0,width:400,height:800 },insets:{ top:24,bottom:24,left:0,right:0 } };
function queries():LibraryQueries { return { get:jest.fn(),list:jest.fn(async () => ok({ items:[],next:null })),subjects:jest.fn(async () => ok({ items:[],next:null })),search:jest.fn(async () => ok({ items:[],next:null })),uncategorizedCount:jest.fn(async () => ok(0)) }; }
test('Library renders real empty data without enabled import/search placeholders and unsubscribes',async () => {
  const q=queries(), unsubscribe=jest.fn(), subscribe=jest.fn(() => unsubscribe);
  const view=await render(<SafeAreaProvider initialMetrics={metrics}><LibraryScreen queries={q} subscribe={subscribe} /></SafeAreaProvider>);
  expect(await screen.findByText('No documents yet')).toBeVisible(); expect(q.list).toHaveBeenCalledWith({ scope:{ kind:'all' },limit:30,after:undefined });
  expect(screen.queryByRole('button',{ name:/add|capture|search/i })).toBeNull(); await view.unmount(); expect(unsubscribe).toHaveBeenCalledTimes(1);
});
test('read failure hides raw errors and retry invokes the actual query again',async () => {
  const q=queries(); jest.mocked(q.list).mockResolvedValueOnce(err({ code:'DatabaseUnavailable' })).mockResolvedValueOnce(ok({ items:[],next:null }));
  await render(<SafeAreaProvider initialMetrics={metrics}><LibraryScreen queries={q} subscribe={() => () => undefined} /></SafeAreaProvider>);
  expect(await screen.findByText("Couldn't load documents")).toBeVisible(); await fireEvent.press(screen.getByRole('button',{ name:'Try again' }));
  expect(await screen.findByText('No documents yet')).toBeVisible(); expect(q.list).toHaveBeenCalledTimes(2);
});
test('Subjects displays derived local count and refreshes after commit hints',async () => {
  const q=queries(); jest.mocked(q.uncategorizedCount).mockResolvedValue(ok(4));
  let hint:() => void=() => undefined; const subscribe=(listener:() => void) => { hint=listener; return () => undefined; };
  await render(<SafeAreaProvider initialMetrics={metrics}><SubjectsScreen queries={q} subscribe={subscribe} /></SafeAreaProvider>);
  expect(await screen.findByText('4 documents')).toBeVisible(); expect(screen.getByText('Uncategorized')).toBeVisible();
  jest.mocked(q.uncategorizedCount).mockResolvedValue(ok(5)); await act(async () => hint()); expect(await screen.findByText('5 documents')).toBeVisible();
});
