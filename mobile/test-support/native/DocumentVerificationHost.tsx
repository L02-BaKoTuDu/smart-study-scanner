import { useEffect, useState } from 'react';
import { BackHandler, Button, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Asset } from 'expo-asset';
import { monotonicClock } from '../../src/core/infrastructure/monitoring/monotonicClock';
import { randomIds } from '../../src/core/infrastructure/randomIds';
import { PrivateImageFiles } from '../../src/core/infrastructure/files/PrivateImageFiles';
import { openSqlDatabase } from '../../src/core/infrastructure/database/openDatabase';
import { migrateDatabase } from '../../src/core/infrastructure/database/migrateDatabase';
import { WriteCoordinator } from '../../src/core/infrastructure/database/WriteCoordinator';
import { copyOcrText, createLibraryModule } from '../../src/features/library/module';
import { DocumentPreviewScreen, SubjectDocumentsScreen } from '../../src/features/library/ui';
import { createSearchModule } from '../../src/features/search/module';
import { SearchRoute } from '../../src/features/search/ui';
import { createOcrWorker } from '../../src/features/ocr/module';
import type { ReadableImages } from '../../src/shared/ui/ReadableImages';
import { err, ok, type Result } from '../../src/core/contracts/result';
import { FakeOcrEngine, type FakeStep } from '../ocr/FakeOcrEngine';
import vietnameseAsset from '../fixtures/ocr/vietnamese.png';

function value<T>(result: Result<T, unknown>) {
  if (!result.ok) throw new Error('Document UI fixture unavailable');
  return result.value;
}

async function openFixture() {
  const writes = new WriteCoordinator();
  const database = await openSqlDatabase('verification-document-ui.db');
  try {
    value(await migrateDatabase(database, writes));
    const files = new PrivateImageFiles(randomIds, 'verification-document-ui');
    const library = createLibraryModule({ database, writes, files, ids: randomIds, now: Date.now });
    const search = createSearchModule({ queries: library.queries, subjectQueries: library.subjectQueries });
    const images: ReadableImages = { async lease(image) {
      try { return ok(await files.lease(image)); } catch { return err({ code: 'FileUnavailable' }); }
    } };
    const scripts = new Map<string, FakeStep[]>();
    const { runner } = createOcrWorker({ engine: new FakeOcrEngine(scripts), work: library.ocrWork, changes: library.ocrChanges, owner: randomIds.next() });
    const unsubscribe = files.onStoredRelease(() => { void library.management.collect(); });
    const findSubject = async (name: string) => {
      const { items } = value(await library.queries.subjects());
      return items.find(subject => subject.displayName === name)?.id ?? value(await library.subjects.create(name)).id;
    };
    const subjectId = await findSubject('Synthetic Circuit Lab');
    async function save(title: string, subject: string, capturedAt: number) {
      const source = await Asset.fromModule(vietnameseAsset).downloadAsync();
      if (!source.localUri || !source.width || !source.height) throw new Error('Document UI image fixture unavailable');
      const image = await files.stage(source.localUri, { width: source.width, height: source.height, mimeType: 'image/png' });
      const id = randomIds.next();
      scripts.set(`${id}_1_${image.key}`, [{ kind: 'success', text: 'Điện tử công suất\nMạch chỉnh lưu và dòng điện.' }]);
      try { return value(await library.commands.save({ id, image, title, subjectId: subject, source: 'gallery', capturedAt })).document.id; }
      finally { files.discardDraft(image); }
    }
    const stored = await database.get('SELECT id FROM save_receipts LIMIT 1');
    if (!stored) {
      await save('Synthetic older slide', subjectId, Date.now() - 86400000);
      await save('Synthetic newer slide', subjectId, Date.now());
      await save('Synthetic other subject', await findSubject('Synthetic Calculus Lab'), Date.now());
    }
    await runner.start({ initiallyActive: true });
    await runner.settled();
    return { library, search, images, subjectId, save, async close() { unsubscribe(); await runner.stop(); await writes.idle(); await database.close(); } };
  } catch (error) { await database.close(); throw error; }
}

export default function DocumentVerificationHost({ onClose }: { onClose: () => void }) {
  const [fixture, setFixture] = useState<Awaited<ReturnType<typeof openFixture>> | null>(null);
  const [error, setError] = useState(false);
  const [searching, setSearching] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  useEffect(() => {
    let active = true;
    const opened = openFixture();
    void opened.then(result => { if (active) setFixture(result); }, () => { if (active) setError(true); });
    return () => { active = false; void opened.then(result => result.close()).catch(() => undefined); };
  }, []);
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (preview) setPreview(null);
      else if (searching) setSearching(false);
      else onClose();
      return true;
    });
    return () => subscription.remove();
  }, [preview, searching, onClose]);
  if (!fixture) return <Text>{error ? 'Could not open document UI fixture' : 'Preparing document UI fixture'}</Text>;
  const { library, search, images, subjectId } = fixture;
  const base = { queries: library.queries, images, subscribe: library.subscribe };
  return <SafeAreaProvider>
    <View style={{ flex: 1, display: preview || searching ? 'none' : 'flex' }}>
      <SubjectDocumentsScreen {...base} id={subjectId} subjectQueries={library.subjectQueries} commands={library.subjects}
        management={library.management} onBack={onClose} onSearch={() => setSearching(true)} onOpen={setPreview} />
      <Button title="Save synthetic photo" disabled={saving} onPress={() => {
        setSaving(true); setSaved(false);
        void fixture.save('Synthetic saved photo', subjectId, Date.now()).then(() => setSaved(true), () => setError(true)).finally(() => setSaving(false));
      }} />
      {saved && <Text>Saved synthetic photo</Text>}
      {error && <Text>Could not save fixture</Text>}
    </View>
    {searching && <View style={{ flex: 1, display: preview ? 'none' : 'flex' }}><SearchRoute {...base} search={search.documents}
      subjectQueries={library.subjectQueries} monotonic={monotonicClock} initialScope={{ kind: 'subject', id: subjectId }}
      heading="Search in subject" onBack={() => setSearching(false)} onOpenResult={setPreview} /></View>}
    {preview && <DocumentPreviewScreen {...base} key={preview} id={preview} management={library.management}
      copyText={copyOcrText} onBack={() => setPreview(null)} />}
  </SafeAreaProvider>;
}
