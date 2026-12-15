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
