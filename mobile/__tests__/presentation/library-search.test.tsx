import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { LibrarySearchRoute } from '../../src/bootstrap/presentation/LibrarySearchRoute';
import { SearchDocuments } from '../../src/features/search';
import type { ApplicationGraph } from '../../src/bootstrap/createApplication';
import type { DocumentDetail, LibraryQueries } from '../../src/features/library';
import { ok, err } from '../../src/core/contracts/result';
import { FakeTelemetry } from '../../test-support/monitoring/FakeTelemetry';
import { deferred } from '../../test-support/testing/deferred';

const mockPush=jest.fn();
let mockGraph:ApplicationGraph;
jest.mock('expo-router',()=>({useRouter:()=>({push:mockPush})}));
jest.mock('../../src/bootstrap/AppBindings',()=>({useAppBindings:()=>mockGraph}));
const metrics={frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}};
const image={kind:'stored' as const,key:'synthetic-fixture',width:32,height:32,mimeType:'image/png' as const};
function doc(id:string):DocumentDetail{return{id,title:`Notes ${id}`,subjectId:null,subjectName:null,image,imageBytes:64,imageRevision:1,source:'gallery',capturedAt:null,createdAt:1000,updatedAt:1000,revision:1,ocrState:'completed',ocrText:'Điện tử'};}
function setup(){
 const q:LibraryQueries={get:jest.fn(),list:jest.fn(),subjects:jest.fn(),uncategorizedCount:jest.fn(),search:jest.fn(async()=>ok({items:[],next:null}))};
 let change=()=>undefined as void,clock=0;
 const telemetry=new FakeTelemetry();
 mockGraph={library:{queries:q,subjectQueries:{get:jest.fn()},subscribe:(listener:()=>void)=>{change=listener;return()=>undefined;}},search:{documents:new SearchDocuments(q)},
  images:{lease:jest.fn(async()=>ok({uri:'file:///synthetic.png',release:jest.fn()}))},telemetry,monotonic:{nowMs:()=>++clock}} as unknown as ApplicationGraph;
 return{q,telemetry,change:()=>change(),view:()=>render(<SafeAreaProvider initialMetrics={metrics}><LibrarySearchRoute/></SafeAreaProvider>)};
}

test('Library toolbar queries the full search port, opens actual Preview and preserves context on return',async()=>{
 const s=setup();
 // Full-corpus (>30) filtering is verified against real SQLite in integration/search.
 // The UI test only needs a populated page and a distinct out-of-page result.
 jest.mocked(s.q.search).mockResolvedValueOnce(ok({items:[doc('page-one'),doc('page-two')],next:{date:1,id:'page-two'}})).mockResolvedValueOnce(ok({items:[doc('outside-first-page')],next:null}));
 await s.view();await screen.findByRole('button',{name:'Load more'});
 expect(s.q.list).not.toHaveBeenCalled();expect(s.telemetry.events).toHaveLength(0);
 await fireEvent.changeText(screen.getByLabelText('Search documents'),'Điện "tử"');
 expect(s.q.search).toHaveBeenCalledTimes(1);
 await fireEvent(screen.getByLabelText('Search documents'),'submitEditing');
 await screen.findByText('Notes outside-first-page');
 expect(s.q.search).toHaveBeenLastCalledWith(expect.objectContaining({match:'"dien"* AND "tu"*',scope:{kind:'all'}}));
 await fireEvent.press(screen.getByRole('button',{name:'Open Notes outside-first-page'}));
 expect(mockPush).toHaveBeenCalledWith({pathname:'/preview',params:{id:'outside-first-page'}});
 expect(screen.getByLabelText('Search documents')).toHaveDisplayValue('Điện "tử"');
 expect(s.telemetry.events).toHaveLength(1);
 expect(JSON.stringify(s.telemetry.events)).not.toContain('Điện');
 await act(async()=>s.change());
 expect(s.telemetry.events).toHaveLength(1);
});

test('Library Date has real Apply/Cancel/Clear semantics and date-only does not emit search telemetry',async()=>{
 const s=setup();await s.view();await screen.findByText('No documents yet');
 await fireEvent.press(screen.getByRole('button',{name:'Date'}));
 await fireEvent.press(screen.getByRole('button',{name:'Previous month'}));
 await fireEvent.press(screen.getByRole('button',{name:'Cancel'}));
 expect(s.q.search).toHaveBeenCalledTimes(1);
 await fireEvent.press(screen.getByRole('button',{name:'Date'}));
 const now=new Date(),day=new Date(now.getFullYear(),now.getMonth(),10);
 const label=day.toLocaleDateString();
 await fireEvent.press(screen.getByRole('button',{name:label}));
 await fireEvent.press(screen.getByRole('button',{name:'Apply'}));
 expect(s.q.search).toHaveBeenLastCalledWith(expect.objectContaining({from:day.getTime(),match:null}));
 expect(s.telemetry.events).toHaveLength(0);
 expect(screen.getByRole('button',{name:/Date filter:/})).toBeVisible();
 await fireEvent.press(screen.getByRole('button',{name:'Clear dates'}));
 expect(jest.mocked(s.q.search).mock.calls.at(-1)?.[0].from).toBeUndefined();
 expect(jest.mocked(s.q.search).mock.calls.at(-1)?.[0].to).toBeUndefined();
 expect(s.telemetry.events).toHaveLength(0);
});

test('Library ignores stale query results and late responses after unmount',async()=>{
 const s=setup(),slow=deferred<Awaited<ReturnType<LibraryQueries['search']>>>();
 jest.mocked(s.q.search).mockResolvedValueOnce(ok({items:[],next:null})).mockReturnValueOnce(slow.promise).mockResolvedValueOnce(ok({items:[doc('latest')],next:null}));
 const view=await s.view();await screen.findByText('No documents yet');
 await fireEvent.changeText(screen.getByLabelText('Search documents'),'old');await fireEvent(screen.getByLabelText('Search documents'),'submitEditing');
 await fireEvent.changeText(screen.getByLabelText('Search documents'),'latest');await fireEvent(screen.getByLabelText('Search documents'),'submitEditing');
 await screen.findByText('Notes latest');
 await view.unmount();
 await act(async()=>slow.resolve(ok({items:[doc('stale')],next:null})));
 expect(s.telemetry.events).toHaveLength(1);
});

test('Library pagination stays on applied query and resets cursor for a new query',async()=>{
 const s=setup();jest.mocked(s.q.search).mockResolvedValueOnce(ok({items:[doc('first')],next:{date:1000,id:'first'}}))
  .mockResolvedValueOnce(ok({items:[doc('first'),doc('second')],next:null})).mockResolvedValueOnce(ok({items:[doc('filtered')],next:null}));
 await s.view();await fireEvent.press(await screen.findByRole('button',{name:'Load more'}));
 await screen.findByText('Notes second');expect(screen.getAllByText('Notes first')).toHaveLength(1);
 expect(s.q.search).toHaveBeenNthCalledWith(2,expect.objectContaining({after:{date:1000,id:'first'}}));
 await fireEvent.changeText(screen.getByLabelText('Search documents'),'filtered');await fireEvent(screen.getByLabelText('Search documents'),'submitEditing');
 await screen.findByText('Notes filtered');expect(jest.mocked(s.q.search).mock.calls.at(-1)?.[0].after).toBeUndefined();
 expect(screen.queryByText('Notes second')).toBeNull();expect(s.telemetry.events).toHaveLength(1);
});

test('Library read error retries, and a filtered zero result differs from an empty library',async()=>{
 const s=setup();jest.mocked(s.q.search).mockResolvedValueOnce(err({code:'DatabaseUnavailable'})).mockResolvedValue(ok({items:[],next:null}));
 await s.view();await fireEvent.press(await screen.findByRole('button',{name:'Try again'}));await screen.findByText('No documents yet');
 await fireEvent.changeText(screen.getByLabelText('Search documents'),'missing');await fireEvent(screen.getByLabelText('Search documents'),'submitEditing');
 expect(await screen.findByText('No results')).toBeVisible();expect(screen.queryByText('No documents yet')).toBeNull();
 await fireEvent.press(screen.getByRole('button',{name:'Clear query'}));expect(await screen.findByText('No documents yet')).toBeVisible();
});

test('Library combines keyword with an inclusive local-day end and supports an end-only date filter',async()=>{
 const s=setup();await s.view();await screen.findByText('No documents yet');
 await fireEvent.changeText(screen.getByLabelText('Search documents'),'điện');
 await fireEvent(screen.getByLabelText('Search documents'),'submitEditing');
 await fireEvent.press(screen.getByRole('button',{name:'Date'}));
 const now=new Date(),end=new Date(now.getFullYear(),now.getMonth(),15);
 await fireEvent.press(screen.getByRole('button',{name:'Choose end date'}));
 await fireEvent.press(screen.getByRole('button',{name:end.toLocaleDateString()}));
 await fireEvent.press(screen.getByRole('button',{name:'Apply'}));
 expect(s.q.search).toHaveBeenLastCalledWith(expect.objectContaining({match:'"dien"*',to:new Date(end.getFullYear(),end.getMonth(),16).getTime()}));
 expect(jest.mocked(s.q.search).mock.calls.at(-1)?.[0].from).toBeUndefined();
 expect(s.telemetry.events).toHaveLength(2);
 await fireEvent.press(screen.getByRole('button',{name:'Clear query'}));
 expect(jest.mocked(s.q.search).mock.calls.at(-1)?.[0].to).toBe(new Date(end.getFullYear(),end.getMonth(),16).getTime());
 expect(s.telemetry.events).toHaveLength(2);
});
