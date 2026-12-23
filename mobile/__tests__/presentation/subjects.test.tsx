import { SafeAreaProvider } from 'react-native-safe-area-context';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SubjectEditor } from '../../src/features/library/presentation/SubjectEditor';
import { SubjectsScreen } from '../../src/features/library/presentation/SubjectsScreen';
import { SubjectActions } from '../../src/features/library/presentation/SubjectActions';
import type { Subject, SubjectCommands } from '../../src/features/library';
import { err, ok } from '../../src/core/contracts/result';
import { deferred } from '../../test-support/testing/deferred';
const subject:Subject={ id:'11111111-1111-4111-8111-111111111111',displayName:'Toán',normalizedName:'toán',code:null,color:null,description:null,createdAt:1000,updatedAt:1000,revision:2,count:3 };
function commands():SubjectCommands { return { create:jest.fn(async()=>ok(subject)),rename:jest.fn(async()=>ok(subject)),delete:jest.fn(async()=>ok(undefined)) }; }
test('blank initial editor retains the exact draft on duplicate and Cancel makes no write',async()=> {
  const c=commands(),cancel=jest.fn(),saved=jest.fn(); jest.mocked(c.create).mockResolvedValue(err({ code:'DuplicateSubject' }));
  await render(<SubjectEditor commands={c} onSaved={saved} onCancel={cancel} />);
  expect(screen.getByLabelText('Subject name')).toHaveDisplayValue('');
  await fireEvent.changeText(screen.getByLabelText('Subject name'),'  TOÁN '); await fireEvent.press(screen.getByRole('button',{ name:'Create subject' }));
  expect(await screen.findByText('A subject with this name already exists.')).toBeVisible(); expect(screen.getByLabelText('Subject name')).toHaveDisplayValue('  TOÁN ');
  await fireEvent.press(screen.getByRole('button',{ name:'Cancel' })); expect(cancel).toHaveBeenCalledTimes(1); expect(c.create).toHaveBeenCalledTimes(1); expect(saved).not.toHaveBeenCalled();
});
test('pending rename uses snapshot id/revision and prevents double submit/cancel',async()=> {
  const c=commands(),pending=deferred<Awaited<ReturnType<SubjectCommands['rename']>>>(),saved=jest.fn(); jest.mocked(c.rename).mockReturnValue(pending.promise);
  await render(<SubjectEditor subject={subject} commands={c} onSaved={saved} onCancel={jest.fn()} />);
  expect(screen.getByLabelText('Subject name')).toHaveDisplayValue('Toán');
  await fireEvent.changeText(screen.getByLabelText('Subject name'),'New'); await fireEvent.press(screen.getByRole('button',{ name:'Save changes' }));
  expect(screen.getByRole('button',{ name:'Saving…' })).toBeDisabled(); expect(screen.getByRole('button',{ name:'Cancel' })).toBeDisabled();
  await fireEvent(screen.getByLabelText('Subject name'),'submitEditing'); expect(c.rename).toHaveBeenCalledTimes(1); expect(c.rename).toHaveBeenCalledWith(subject.id,2,'New');
  await act(async()=>pending.resolve(ok({ ...subject,displayName:'New',revision:3 }))); expect(saved).toHaveBeenCalledWith(expect.objectContaining({ id:subject.id,revision:3 }));
});
test('delete confirmation targets the selected subject and Cancel never deletes',async()=> {
  const c=commands(),close=jest.fn();
  await render(<SubjectActions target={subject} commands={c} queries={{ get:jest.fn() }} onClose={close} />);
  await fireEvent.press(screen.getByRole('button',{ name:'Delete subject' })); expect(screen.getByText(/Documents will be kept/)).toBeVisible();
  await fireEvent.press(screen.getByRole('button',{ name:'Cancel' })); expect(c.delete).not.toHaveBeenCalled(); expect(close).toHaveBeenCalledTimes(1);
  await fireEvent.press(screen.getByRole('button',{ name:'Delete subject' })); expect(c.delete).toHaveBeenCalledWith(subject.id,subject.revision);
});
test('subject sort survives editor cancel; virtual Uncategorized has no destructive menu',async()=> {
  const c=commands(),queries={ get:jest.fn(),list:jest.fn(),subjects:jest.fn(async()=>ok({ items:[subject],next:null })),search:jest.fn(),uncategorizedCount:jest.fn(async()=>ok(2)) };
  await render(<SafeAreaProvider initialMetrics={{ frame:{ x:0,y:0,width:400,height:800 },insets:{ top:24,bottom:24,left:0,right:0 } }}><SubjectsScreen queries={queries} commands={c} subjectQueries={{ get:jest.fn() }} subscribe={()=>()=>undefined} onOpen={jest.fn()} /></SafeAreaProvider>);
  await screen.findByText('Toán'); await fireEvent.press(screen.getByRole('button',{ name:'Sort by Created' }));
  await screen.findByText('Created ↑'); await fireEvent.press(screen.getByRole('button',{ name:'Add subject' })); await fireEvent.press(screen.getByRole('button',{ name:'Cancel' }));
  expect(screen.getByText('Created ↑')).toBeVisible(); expect(queries.subjects).toHaveBeenLastCalledWith(expect.objectContaining({ sort:'created-asc' }));
  expect(screen.queryByRole('button',{ name:'Options for Uncategorized' })).toBeNull(); expect(c.create).not.toHaveBeenCalled();
});

function screenQueries(){return{get:jest.fn(),list:jest.fn(),subjects:jest.fn(async()=>ok({items:[subject],next:null})),search:jest.fn(),uncategorizedCount:jest.fn(async()=>ok(0))};}
const metrics={frame:{x:0,y:0,width:400,height:800},insets:{top:24,bottom:24,left:0,right:0}};

test('Subjects loading, empty and read error use actual states with retry and preserve Uncategorized',async()=>{
 const q=screenQueries(),load=deferred<Awaited<ReturnType<typeof q.subjects>>>();
 q.subjects.mockReturnValueOnce(load.promise);
 const view=await render(<SafeAreaProvider initialMetrics={metrics}><SubjectsScreen queries={q} subscribe={()=>()=>undefined}/></SafeAreaProvider>);
 expect(screen.getByText('Preparing your subject list…')).toBeVisible();
 await act(async()=>load.resolve(ok({items:[],next:null})));
 expect(await screen.findByText('No subjects yet')).toBeVisible();expect(screen.getByText('Uncategorized')).toBeVisible();
 await view.unmount();
 const failed={...screenQueries(),subjects:jest.fn().mockResolvedValueOnce(err({code:'DatabaseUnavailable'})).mockResolvedValueOnce(ok({items:[subject],next:null}))};
 await render(<SafeAreaProvider initialMetrics={metrics}><SubjectsScreen queries={failed} subscribe={()=>()=>undefined}/></SafeAreaProvider>);
 await fireEvent.press(await screen.findByRole('button',{name:'Try again'}));
 expect(await screen.findByText('Toán')).toBeVisible();expect(failed.subjects).toHaveBeenCalledTimes(2);
});

test('create success waits for the durable result and View subjects returns to the list',async()=>{
 const c=commands(),q=screenQueries(),save=deferred<Awaited<ReturnType<SubjectCommands['create']>>>();c.create=jest.fn(()=>save.promise);
 await render(<SafeAreaProvider initialMetrics={metrics}><SubjectsScreen queries={q} commands={c} subjectQueries={{get:jest.fn()}} subscribe={()=>()=>undefined}/></SafeAreaProvider>);
 await screen.findByText('Toán');await fireEvent.press(screen.getByRole('button',{name:'Add subject'}));
 await fireEvent.changeText(screen.getByLabelText('Subject name'),'Toán');await fireEvent.press(screen.getByRole('button',{name:'Create subject'}));
 expect(screen.queryByText('Subject saved')).toBeNull();expect(screen.getByRole('button',{name:'Saving…'})).toBeDisabled();
 await act(async()=>save.resolve(ok(subject)));
 expect(await screen.findByText('Subject saved')).toBeVisible();
 await fireEvent.press(screen.getByRole('button',{name:'View subjects'}));
 expect(screen.queryByText('Subject saved')).toBeNull();expect(screen.getByText('Toán')).toBeVisible();
});

test('rename through subject actions produces saved feedback, Cancel and failed writes do not',async()=>{
 const c=commands(),q=screenQueries();c.rename=jest.fn().mockResolvedValueOnce(err({code:'DuplicateSubject'})).mockResolvedValueOnce(ok({...subject,displayName:'Renamed'}));
 await render(<SafeAreaProvider initialMetrics={metrics}><SubjectsScreen queries={q} commands={c} subjectQueries={{get:jest.fn(async()=>ok(subject))}} subscribe={()=>()=>undefined}/></SafeAreaProvider>);
 await screen.findByText('Toán');await fireEvent.press(screen.getByRole('button',{name:'Add subject'}));
 await fireEvent.press(screen.getByRole('button',{name:'Cancel'}));expect(screen.queryByText('Subject saved')).toBeNull();
 await fireEvent.press(screen.getByRole('button',{name:'Options for Toán'}));await fireEvent.press(screen.getByRole('button',{name:'Edit subject'}));
 await screen.findByLabelText('Subject name');await fireEvent.changeText(screen.getByLabelText('Subject name'),'Renamed');
 await fireEvent.press(screen.getByRole('button',{name:'Save changes'}));await screen.findByText('A subject with this name already exists.');
 expect(screen.queryByText('Subject saved')).toBeNull();expect(screen.getByLabelText('Subject name')).toHaveDisplayValue('Renamed');
 await fireEvent.press(screen.getByRole('button',{name:'Save changes'}));expect(await screen.findByText('Subject saved')).toBeVisible();
 expect(c.rename).toHaveBeenLastCalledWith(subject.id,subject.revision,'Renamed');
});
