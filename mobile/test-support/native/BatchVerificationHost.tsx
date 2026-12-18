import { useEffect, useState } from 'react';
import { BackHandler, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { ImageFileFailure, PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { err, ok, type Result } from '../../src/core/contracts/result';
import { copyOcrText, createLibraryModule } from '../../src/features/library/module';
import { createCaptureModule } from '../../src/features/capture/module';
import { BatchScreen } from '../../src/features/capture/ui';
import { DocumentPreviewScreen, SubjectDocumentsScreen } from '../../src/features/library/ui';
import { createOcrWorker } from '../../src/features/ocr/module';
import type { ReadableImages } from '../../src/shared/ui/ReadableImages';
import { FakeOcrEngine, type FakeStep } from '../ocr/FakeOcrEngine';

function value<T>(result: Result<T, unknown>) {
  if (!result.ok) throw new Error('Batch fixture unavailable');
  return result.value;
}
function script(title: string): FakeStep {
  if (title.endsWith(' 2')) return { kind: 'success', text: '' };
  if (title.endsWith(' 3')) return { kind: 'failure', code: 'RecognitionFailed' };
  return { kind: 'success', text: 'Điện tử công suất' };
}

async function openHost() {
  const database = await openSqlDatabase('verification-batch-ui.db');
  const writes = new WriteCoordinator();
  try {
    value(await migrateDatabase(database, writes));
    await database.exec('CREATE TABLE IF NOT EXISTS verification_batch_failure (slot INTEGER PRIMARY KEY)');
    const files = new PrivateImageFiles(randomIds, 'verification-batch-ui');
    const promote = files.promote.bind(files);
    // An explicit, durable test-only fault after one successful commit. The next
    // process can retry without rearming the same fault.
    files.promote = async (...args) => {
      const count = await database.get<{ n: number }>('SELECT COUNT(*) AS n FROM documents');
      if (count?.n === 1 && !await database.get('SELECT slot FROM verification_batch_failure WHERE slot=1')) {
        await database.run('INSERT INTO verification_batch_failure VALUES(1)');
        throw new ImageFileFailure('StorageFull');
      }
      return promote(...args);
    };
    const library = createLibraryModule({ database, writes, files, ids: randomIds, now: Date.now });
    const existing = value(await library.queries.subjects());
    const subjectId = existing.items.find(subject => subject.displayName === 'Synthetic Batch Lab')?.id ??
      value(await library.subjects.create('Synthetic Batch Lab')).id;
    const scripts = new Map<string, FakeStep[]>();
    for (const row of await database.all<{ image_key: string; title: string }>('SELECT image_key,title FROM documents')) {
      scripts.set(row.image_key, [script(row.title)]);
    }
    const commands = { ...library.commands, async save(input: Parameters<typeof library.commands.save>[0]) {
      scripts.set(`${input.id}_1_${input.image.key}`, [script(input.title)]);
      return library.commands.save(input);
    } };
    const capture = createCaptureModule({ database, writes, files, commands, ids: randomIds, now: Date.now });
    const images: ReadableImages = { async lease(image) {
      try { return ok(await files.lease(image)); } catch { return err({ code: 'FileUnavailable' }); }
    } };
    const { runner } = createOcrWorker({ engine: new FakeOcrEngine(scripts), work: library.ocrWork, changes: library.ocrChanges, owner: randomIds.next() });
    await runner.start({ initiallyActive: true });
    await capture.batch.open(subjectId);
    return { library, capture, images, subjectId, async dispose() {
      await capture.dispose(); await runner.stop(); await writes.idle(); await database.close();
    } };
  } catch (error) { await database.close(); throw error; }
}

export default function BatchVerificationHost({ onClose }: { onClose(): void }) {
  const [host, setHost] = useState<Awaited<ReturnType<typeof openHost>> | null>(null);
  const [error, setError] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const opening = openHost();
    void opening.then(result => { if (active) setHost(result); }, () => { if (active) setError(true); });
    return () => { active = false; void opening.then(result => result.dispose()).catch(() => undefined); };
  }, []);
  useEffect(() => {
    if (!preview) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { setPreview(null); return true; });
    return () => sub.remove();
  }, [preview]);
  if (!host) return <Text>{error ? 'Batch verification unavailable' : 'Opening batch verification'}</Text>;
  const { library, capture, images, subjectId } = host;
  return <SafeAreaProvider>
    {preview ? <DocumentPreviewScreen key={preview} id={preview} queries={library.queries} images={images}
      subscribe={library.subscribe} copyText={copyOcrText} management={library.management} onBack={() => setPreview(null)} />
      : selected ? <SubjectDocumentsScreen id={selected} queries={library.queries} subjectQueries={library.subjectQueries}
        commands={library.subjects} management={library.management} images={images} subscribe={library.subscribe}
        onBack={onClose} onOpen={setPreview} />
        : <View style={{ flex: 1 }}><BatchScreen batch={capture.batch} images={images} queries={library.queries}
          subjectQueries={library.subjectQueries} subjects={library.subjects} subscribe={library.subscribe} onOpen={setPreview}
          onDone={subject => setSelected(subject ?? 'uncategorized')} onClose={onClose}
          onReload={() => { void capture.batch.open(subjectId); }} /></View>}
  </SafeAreaProvider>;
}
