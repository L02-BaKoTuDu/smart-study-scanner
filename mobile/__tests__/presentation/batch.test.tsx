import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BatchScreen } from '../../src/features/capture/ui';
import { BatchImport } from '../../src/features/capture/domain/BatchImport';
import type { BatchManifest } from '../../src/features/capture/domain/BatchManifest';
import type { DocumentCommands, LibraryQueries, SubjectCommands, SubjectQueries } from '../../src/features/library';
import { ok } from '../../src/core/contracts/result';

import 'react-native-gesture-handler/jestSetup';

const metrics = { frame:{ x:0,y:0,width:400,height:800 },insets:{ top:24,bottom:24,left:0,right:0 } };
const id = (n: number) => `70000000-0000-4000-8000-${String(n).padStart(12,'0')}`;
const subject = id(500);
const images = [1,2,3].map(n => ({ kind:'draft' as const,key:`batch_${id(n)}`,width:50,height:50,mimeType:'image/png' as const }));

test('review order, remove, choose subject, confirm generated titles and open a saved item', async () => {
  let persisted: BatchManifest | null = null;
  const outcomes = new Set<string>();
  let sequence = 100;
  const commands: DocumentCommands = {
    async save(input) {
      outcomes.add(input.id);
      return ok({ disposition:'created',document:{ ...input,image:{ ...input.image,kind:'stored' },imageBytes:12,
        imageRevision:1,capturedAt:null,createdAt:1,updatedAt:1,revision:1 } });
    },
    async getSaveOutcome(id) { return ok(outcomes.has(id) ? 'saved' : 'absent'); },
  };
  const batch = new BatchImport({ async read(){ return persisted; },async write(value){ persisted = value; } },
    { async pickBatch(){ return {images,selected:3,error:null}; },collectBatchDrafts:jest.fn() }, commands, { next:()=>id(++sequence) });
  const queries = { get:jest.fn(async()=>ok({ocrState:'completed'})), subjects:jest.fn(async()=>ok({items:[{id:subject,displayName:'Physics',count:0,revision:1}],next:null})) } as unknown as LibraryQueries;
  const subjectQueries = { get:jest.fn(async()=>ok({displayName:'Physics'})) } as unknown as SubjectQueries;
  const reader = { lease:jest.fn(async()=>ok({uri:'file:///private/photo.png',release:jest.fn()})) };
  const onOpen = jest.fn(), onDone = jest.fn();
  await batch.open(null);
  await render(<SafeAreaProvider initialMetrics={metrics}><BatchScreen batch={batch} images={reader} queries={queries}
    subjectQueries={subjectQueries} subjects={{} as SubjectCommands} subscribe={()=>()=>undefined} onReload={()=>{ void batch.open(null); }}
    onClose={jest.fn()} onDone={onDone} onOpen={onOpen} /></SafeAreaProvider>);
  await fireEvent.press(screen.getByRole('button',{name:'Choose photos'}));
  await screen.findByRole('button',{name:'Remove photo 3'});
  await fireEvent.press(screen.getByRole('button',{name:'Move photo 2 up'}));
  await fireEvent.press(screen.getByRole('button',{name:'Remove photo 3'}));
  await fireEvent.changeText(screen.getByLabelText('Base title'),'Notes');
  await fireEvent.press(screen.getByRole('button',{name:'Uncategorized'}));
  await fireEvent.press(await screen.findByRole('button',{name:'Physics'}));
  await fireEvent.press(screen.getByRole('button',{name:'Import 2 Documents'}));
  await screen.findByText('2 of 2 documents saved');
  expect(await screen.findAllByText('OCR completed')).toHaveLength(2);
  expect(batch.getSnapshot().manifest?.items.map(item=>[item.image.key,item.title])).toEqual([[images[1].key,'Notes 1'],[images[0].key,'Notes 2']]);
  await fireEvent.press(screen.getByRole('button',{name:'Open Notes 1'}));
  expect(onOpen).toHaveBeenCalledWith(batch.getSnapshot().manifest?.items[0].id);
  await fireEvent.press(screen.getByRole('button',{name:'Done'}));
  expect(onDone).toHaveBeenCalledWith(subject);
  await act(async()=>batch.dispose());
});
