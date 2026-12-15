import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { DocumentDetail, DocumentManagement, LibraryQueries, SubjectCursor, SubjectSummary } from '../domain/documents';
import type { LibraryError } from '../domain/ocrWork';
import { ActionButton } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import { CancelButton, subjectDialogStyles as dialog } from './SubjectEditor';

function errorMessage(error: LibraryError) {
  switch (error.code) {
    case 'Conflict': return 'This document changed. Close and reopen its options to try again.';
    case 'NotFound': case 'AlreadyDeleted': return 'This document is no longer available.';
    case 'StorageFull': return 'Storage is full. Free some space and try again.';
    case 'Validation': return error.field === 'subject' ? 'Select an available subject.' : 'Enter a title of 1–200 characters.';
    default: return 'Could not save this change. Try again.';
  }
}

export function DocumentActions({ target, initial, queries, management, onClose, onDeleted }: {
  target: DocumentDetail; initial: 'menu' | 'edit'; queries: LibraryQueries; management: DocumentManagement;
  onClose: () => void; onDeleted?: () => void;
}) {
  const [mode, setMode] = useState<'menu' | 'edit' | 'delete'>(initial);
  const [title, setTitle] = useState(target.title);
  const [subject, setSubject] = useState({ id: target.subjectId, name: target.subjectName ?? 'Uncategorized' });
  const [selecting, setSelecting] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pending = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  async function submit() {
    if (pending.current || mode === 'menu') return;
    pending.current = true;
    setBusy(true);
    setError(null);
    const version = { id: target.id, revision: target.revision };
    try {
      const result = await (mode === 'edit' ? management.edit({ ...version, title, subjectId: subject.id }) : management.delete(version));
      if (!mounted.current) return;
      if (result.ok) {
        onClose();
        if (mode === 'delete') onDeleted?.();
      } else setError(errorMessage(result.error));
    } catch { if (mounted.current) setError('Could not save this change. Try again.'); }
    finally { pending.current = false; if (mounted.current) setBusy(false); }
  }

  const cancel = () => {
    if (pending.current) return;
    if (selecting) setSelecting(false);
    else onClose();
  };
  return <Modal transparent animationType="fade" onRequestClose={cancel}>
    <KeyboardAvoidingView style={dialog.backdrop} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={dialog.center}>
        <View accessibilityViewIsModal style={dialog.dialog}>
          {selecting ? <SubjectChoices queries={queries} onSelect={item => {
            setSubject({ id: item?.id ?? null, name: item?.displayName ?? 'Uncategorized' });
            setSelecting(false);
          }} /> : <>
            <Text accessibilityRole="header" style={dialog.title}>{mode === 'edit' ? 'Edit document details' : mode === 'delete' ? 'Delete document?' : 'Document options'}</Text>
            {mode === 'menu' && <>
              <Text style={dialog.body}>{target.title}</Text>
              <ActionButton label="Edit document" onPress={() => setMode('edit')} />
              <ActionButton label="Delete document" onPress={() => setMode('delete')} />
            </>}
            {mode === 'edit' && <>
              <TextInput accessibilityLabel="Document title" value={title} editable={!busy} onChangeText={setTitle} style={s.input} />
              <Text style={dialog.body}>Subject</Text>
              <Choice label={subject.name} onPress={() => setSelecting(true)} disabled={busy} />
            </>}
            {mode === 'delete' && <Text style={dialog.body}>“{target.title}” will be removed from this device.</Text>}
            {error && <Text accessibilityRole="alert" style={s.error}>{error}</Text>}
            {mode !== 'menu' && <ActionButton label={busy ? 'Working…' : mode === 'edit' ? 'Save changes' : 'Confirm delete'} disabled={busy} onPress={() => { void submit(); }} />}
          </>}
          <CancelButton onPress={cancel} disabled={busy} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </Modal>;
}

function Choice({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: Boolean(disabled) }} disabled={disabled} onPress={onPress} style={s.input}><Text style={dialog.body}>{label}</Text></Pressable>;
}

function SubjectChoices({ queries, onSelect }: { queries: LibraryQueries; onSelect: (subject: SubjectSummary | null) => void }) {
  const [items, setItems] = useState<readonly SubjectSummary[]>([]);
  const [page, setPage] = useState<SubjectCursor | undefined>();
  const [next, setNext] = useState<SubjectCursor | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    let active = true;
    const load = async () => {
      try {
        const result = await queries.subjects({ limit: 30, after: page });
        if (!active) return;
        if (!result.ok) { setStatus('error'); return; }
        setItems(current => page ? [...current, ...result.value.items.filter(item => !current.some(existing => existing.id === item.id))] : result.value.items);
        setNext(result.value.next);
        setStatus('ready');
      } catch { if (active) setStatus('error'); }
    };
    void load();
    return () => { active = false; };
  }, [queries, page, attempt]);
  return <>
    <Text accessibilityRole="header" style={dialog.title}>Choose subject</Text>
    <Choice label="Uncategorized" onPress={() => onSelect(null)} />
    {items.map(item => <Choice key={item.id} label={item.displayName} onPress={() => onSelect(item)} />)}
    {status === 'loading' && <Text>Loading subjects…</Text>}
    {status === 'error' && <Choice label="Retry loading subjects" onPress={() => { setStatus('loading'); setAttempt(value => value + 1); }} />}
    {status === 'ready' && next && <Choice label="More subjects" onPress={() => { setStatus('loading'); setPage(next); }} />}
  </>;
}

const s = StyleSheet.create({
  input: { ...type.body, color: colors.text, minHeight: 48, borderWidth: 1, borderColor: colors.border, borderRadius: 8, padding: 12, justifyContent: 'center' },
  error: { ...type.body, color: colors.danger },
});
