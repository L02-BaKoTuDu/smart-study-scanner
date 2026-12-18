import { useEffect, useState, useSyncExternalStore } from 'react';
import { Alert, BackHandler, FlatList, StyleSheet, Text, TextInput, View } from 'react-native';
import type { DraftImageRef } from '../../../core/contracts/images';
import type { LibraryQueries, SubjectCommands, SubjectQueries } from '../../library';
import { DocumentZoom, SubjectEditor, documentOcrLabel } from '../../library/ui';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import { IconButton } from '../../../shared/ui/IconButton';
import { ActionButton } from '../../../shared/ui/Feedback';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, type } from '../../../shared/theme/tokens';
import type { BatchImport } from '../domain/BatchImport';
import { batchFinished, batchTitle, MAX_BATCH_IMAGES, type BatchItem, type BatchManifest } from '../domain/BatchManifest';
import { Secondary, SubjectPicker } from './CaptureScreen';

export type BatchScreenProps = {
  batch: BatchImport;
  images: ReadableImages;
  queries: LibraryQueries;
  subjectQueries: SubjectQueries;
  subjects: SubjectCommands;
  subscribe(listener: () => void): () => void;
  onReload(): void;
  onClose(): void;
  onDone(subjectId: string | null): void;
  onOpen(id: string): void;
};

export function BatchScreen(props: BatchScreenProps) {
  const { batch, images, onClose, onDone, onReload } = props;
  const state = useSyncExternalStore(batch.subscribe, batch.getSnapshot);
  const manifest = state.manifest;
  const [zoom, setZoom] = useState<DraftImageRef | null>(null);
  const [pickingSubject, setPickingSubject] = useState(false);
  const [creatingSubject, setCreatingSubject] = useState(false);

  function cancel() {
    Alert.alert('Cancel batch?', 'Saved documents will be kept. Unsaved photos in this batch will be discarded.',
      [{ text: 'Keep batch', style: 'cancel' }, { text: 'Cancel batch', style: 'destructive', onPress: () => {
        void batch.cancel().then(() => { if (batch.getSnapshot().loaded && !batch.getSnapshot().manifest) onClose(); });
      } }]);
  }

  function back() {
    if (zoom || creatingSubject) return false;
    if (pickingSubject) { setPickingSubject(false); return true; }
    if (state.busy) return true;
    onClose();
    return true;
  }

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', back);
    return () => subscription.remove();
  });

  const finish = async () => {
    if (!manifest) return;
    const hasSaved = manifest.items.some(item => item.status === 'saved' || item.status === 'deleted');
    const subjectId = manifest.subjectId;
    await batch.finish();
    if (batch.getSnapshot().loaded && !batch.getSnapshot().manifest) {
      if (hasSaved) onDone(subjectId);
      else onClose();
    }
  };

  return <SafeAreaView edges={['top','left','right','bottom']} style={{ flex:1,backgroundColor:colors.surface }}>
    <View style={s.header}>
      <IconButton name="back" label="Back" disabled={state.busy} onPress={back} />
      <Text accessibilityRole="header" style={s.heading}>{manifest?.phase === 'confirmed' || manifest?.phase === 'cancelled' ? 'Batch progress' : 'Batch Import'}</Text>
    </View>
    {state.error && <Text accessibilityRole="alert" style={s.error}>{state.error}</Text>}
    {!state.loaded ? <View style={s.empty}>
      <Text style={s.body}>{state.busy ? 'Loading batch…' : 'Batch state is unavailable.'}</Text>
      {!state.busy && <ActionButton label="Reload batch" onPress={onReload} />}
    </View> : !manifest ? <View style={s.empty}>
      <Text style={s.body}>Choose up to {MAX_BATCH_IMAGES} study photos.</Text>
      <ActionButton label={state.busy ? 'Preparing photos…' : 'Choose photos'} disabled={state.busy} onPress={() => { void batch.pick(); }} />
    </View> : manifest.phase === 'review' ? <BatchReview key={manifest.id} {...props} manifest={manifest} busy={state.busy}
      onZoom={setZoom} onCancel={cancel} pickingSubject={pickingSubject} setPickingSubject={setPickingSubject}
      creatingSubject={creatingSubject} setCreatingSubject={setCreatingSubject} /> : <>
      <ProgressList manifest={manifest} busy={state.busy} queries={props.queries} subscribe={props.subscribe} onOpen={props.onOpen}
        onReplace={id => { void batch.replaceMissing(id); }} />
      <View style={s.footer}>
        {batchFinished(manifest) ? <ActionButton label="Done" disabled={state.busy} onPress={() => { void finish(); }} /> : <>
          <ActionButton label={state.busy ? 'Importing…' : 'Retry remaining photos'} disabled={state.busy} onPress={() => { void batch.retry(); }} />
          <Secondary label="Cancel remaining" onPress={cancel} />
          <Secondary label="Keep for later" disabled={state.busy} onPress={onClose} />
        </>}
      </View>
    </>}
    {zoom && <DocumentZoom image={zoom} images={images} onClose={() => setZoom(null)} />}
  </SafeAreaView>;
}

function BatchReview({ batch, images, queries, subjectQueries, subjects, manifest, busy, onZoom, onCancel,
  pickingSubject, setPickingSubject, creatingSubject, setCreatingSubject }: BatchScreenProps & {
  manifest: BatchManifest; busy: boolean; onZoom(image: DraftImageRef): void; onCancel(): void;
  pickingSubject: boolean; setPickingSubject(value: boolean): void;
  creatingSubject: boolean; setCreatingSubject(value: boolean): void;
}) {
  const [title, setTitle] = useState(manifest.baseTitle);
  const [subjectId, setSubjectId] = useState(manifest.subjectId);
  const [subjectName, setSubjectName] = useState('Uncategorized');
  useEffect(() => {
    let alive = true;
    if (subjectId === null) { setSubjectName('Uncategorized'); return; }
    setSubjectName('Loading subject…');
    void subjectQueries.get(subjectId).then(result => {
      if (alive) setSubjectName(result.ok ? result.value.displayName : 'Subject unavailable');
    }).catch(() => { if (alive) setSubjectName('Subject unavailable'); });
    return () => { alive = false; };
  }, [subjectId, subjectQueries]);

  if (pickingSubject) return <>
    <SubjectPicker queries={queries} selected={subjectId} onSelect={subject => {
      setSubjectId(subject?.id ?? null);
      setPickingSubject(false);
    }} onCreate={() => setCreatingSubject(true)} />
    {creatingSubject && <SubjectEditor commands={subjects} onCancel={() => setCreatingSubject(false)} onSaved={subject => {
      setSubjectId(subject.id); setCreatingSubject(false); setPickingSubject(false);
    }} />}
  </>;

  return <>
    <FlatList data={manifest.items} keyExtractor={item => item.id}
      initialNumToRender={4} maxToRenderPerBatch={4} windowSize={3}
      keyboardShouldPersistTaps="handled" contentContainerStyle={s.content}
      ListHeaderComponent={<View style={s.form}>
        <Text style={s.label}>Base title</Text>
        <TextInput accessibilityLabel="Base title" value={title} onChangeText={setTitle}
          placeholder="Study notes" editable={!busy} style={s.input} autoCapitalize="sentences" />
        <Text style={s.label}>Subject</Text>
        <Secondary label={subjectName} disabled={busy} onPress={() => setPickingSubject(true)} />
        <Secondary label="+ Create subject" disabled={busy} onPress={() => setCreatingSubject(true)} />
        <Text style={s.label}>{manifest.items.length} selected photos</Text>
        <Text style={s.body}>Review the order below. Documents are numbered in this order when you import.</Text>
      </View>}
      renderItem={({ item, index }) => <View style={s.row}>
        <PrivateImage image={item.image} reader={images} fit="contain" style={s.thumbnail} />
        <View style={s.details}>
          <Text style={s.name}>{title.trim() ? batchTitle(title.trim(), index) : `Photo ${index + 1}`}</Text>
          <View style={s.controls}>
            <Secondary label={`View photo ${index + 1}`} displayLabel="View" disabled={busy} onPress={() => onZoom(item.image)} />
            <Secondary label={`Move photo ${index + 1} up`} displayLabel="Move up" disabled={busy || index === 0} onPress={() => { void batch.move(item.id, -1); }} />
            <Secondary label={`Move photo ${index + 1} down`} displayLabel="Move down" disabled={busy || index === manifest.items.length - 1} onPress={() => { void batch.move(item.id, 1); }} />
            <Secondary label={`Remove photo ${index + 1}`} displayLabel="Remove" disabled={busy} onPress={() => { void batch.remove(item.id); }} />
          </View>
        </View>
      </View>}
      ListFooterComponent={<Secondary label="Add more photos" disabled={busy || manifest.items.length >= MAX_BATCH_IMAGES} onPress={() => { void batch.pick(); }} />}
    />
    <View style={s.footer}>
      <ActionButton label={`Import ${manifest.items.length} Documents`} disabled={busy} onPress={() => { void batch.confirm(title, subjectId); }} />
      <Secondary label="Cancel batch" disabled={busy} onPress={onCancel} />
    </View>
    {creatingSubject && <SubjectEditor commands={subjects} onCancel={() => setCreatingSubject(false)} onSaved={subject => {
      setSubjectId(subject.id); setCreatingSubject(false);
    }} />}
  </>;
}

function itemState(item: BatchItem) {
  if (item.status === 'saved') return 'Saved';
  if (item.status === 'deleted') return 'Deleted';
  if (item.status === 'discarded') return 'Cancelled';
  if (item.status === 'pending') return 'Waiting to save';
  switch (item.error) {
    case 'StorageFull': return 'Storage is full. Free space before retrying.';
    case 'FileUnavailable': return 'Photo unavailable. Retry or choose a replacement.';
    case 'Validation': return 'Document details are no longer valid.';
    case 'DatabaseUnavailable': return 'Save outcome is unconfirmed. Retry to reconcile.';
    default: return 'Could not save. Retry remaining photos.';
  }
}

function ProgressList({ manifest, busy, queries, subscribe, onOpen, onReplace }: {
  manifest: BatchManifest; busy: boolean; queries: LibraryQueries; subscribe: BatchScreenProps['subscribe']; onOpen(id: string): void; onReplace(id: string): void;
}) {
  const saved = manifest.items.filter(item => item.status === 'saved').length;
  const failed = manifest.items.filter(item => item.status === 'failed').length;
  return <FlatList data={manifest.items} keyExtractor={item => item.id} contentContainerStyle={s.content}
    ListHeaderComponent={<View style={s.form}>
      <Text accessibilityRole="header" style={s.name}>{saved} of {manifest.items.length} documents saved</Text>
      {failed > 0 && <Text style={s.body}>{failed} failed. Retry only the remaining items.</Text>}
      <Text style={s.body}>{manifest.phase === 'cancelled' ? 'Batch cancelled. Saved documents are kept.' : 'Each saved document has its own OCR status in the Library.'}</Text>
    </View>}
    renderItem={({ item }) => <View style={s.progressRow}>
      <Text style={s.name}>{item.title}</Text>
      <Text style={item.status === 'failed' ? s.error : s.body}>{itemState(item)}</Text>
      {item.status === 'saved' && <><SavedOcrStatus id={item.id} queries={queries} subscribe={subscribe} />
        <Secondary label={`Open ${item.title}`} disabled={busy} onPress={() => onOpen(item.id)} /></>}
      {item.status === 'failed' && item.error === 'FileUnavailable' && <Secondary label={`Replace photo for ${item.title}`} disabled={busy} onPress={() => onReplace(item.id)} />}
    </View>} />;
}

function SavedOcrStatus({ id, queries, subscribe }: { id: string; queries: LibraryQueries; subscribe: BatchScreenProps['subscribe'] }) {
  const [label, setLabel] = useState('Loading OCR status…');
  useEffect(() => {
    let alive = true, revision = 0;
    const refresh = async () => {
      const current = ++revision;
      try {
        const result = await queries.get(id);
        if (alive && current === revision) setLabel(result.ok ? documentOcrLabel(result.value.ocrState) : 'Document unavailable');
      } catch { if (alive && current === revision) setLabel('OCR status unavailable'); }
    };
    const unsubscribe = subscribe(() => { void refresh(); });
    void refresh();
    return () => { alive = false; unsubscribe(); };
  }, [id, queries, subscribe]);
  return <Text style={s.body}>{label}</Text>;
}

const s = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 8, minHeight: 64 },
  heading: { ...type.compact, color: colors.text, flex: 1 },
  content: { padding: 16, gap: 12 },
  empty: { flex: 1, justifyContent: 'center', padding: 20, gap: 16 },
  form: { gap: 12, paddingBottom: 12 },
  label: { ...type.label, color: colors.secondary },
  input: { ...type.body, color: colors.text, minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12 },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border },
  thumbnail: { width: 92, height: 92, borderRadius: 8 },
  details: { flex: 1, gap: 8 },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  name: { ...type.card, color: colors.text },
  body: { ...type.body, color: colors.secondary },
  error: { ...type.body, color: colors.danger, paddingHorizontal: 12 },
  progressRow: { paddingVertical: 12, gap: 8, borderBottomColor: colors.border, borderBottomWidth: 1 },
  footer: { padding: 12, gap: 8, backgroundColor: colors.surface },
});
