import { useEffect, useRef, useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import type { Subject, SubjectCommands } from '../domain/subjects';
import type { LibraryError } from '../domain/ocrWork';
import { colors, type } from '../../../shared/theme/tokens';
import { ActionButton } from '../../../shared/ui/Feedback';

export function subjectError(error:LibraryError) {
  switch(error.code) {
    case 'DuplicateSubject': return 'A subject with this name already exists.';
    case 'Validation': return 'Enter a subject name of 1–120 characters.';
    case 'Conflict': return 'This subject changed. Close and reopen it to try again.';
    case 'NotFound': return 'This subject no longer exists.';
    case 'StorageFull': return 'Storage is full. Free some space and try again.';
    default: return "Couldn't save changes. Try again.";
  }
}
export function CancelButton({ onPress,disabled=false }: { onPress:()=>void; disabled?:boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel="Cancel" accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[styles.cancel,{ opacity:disabled ? 0.4 : 1 }]}><Text style={styles.cancelText}>Cancel</Text></Pressable>;
}
/** Reusable name-only editor: navigation and the calling context stay outside. */
export function SubjectEditor({ commands,subject,onSaved,onCancel }: { commands:SubjectCommands; subject?:Subject; onSaved:(subject:Subject)=>void; onCancel:()=>void }) {
  const [name,setName]=useState(subject?.displayName ?? ''),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false);
  const pending=useRef(false),mounted=useRef(true);
  useEffect(() => { mounted.current=true; return () => { mounted.current=false; }; },[]);
  // Modal owns Android Back; a pending durable write cannot be dismissed/repeated.
  async function submit() {
    if(pending.current) return;
    pending.current=true; setBusy(true); setError(null);
    try {
      const result=await (subject ? commands.rename(subject.id,subject.revision,name) : commands.create(name));
      if(!mounted.current) return;
      if(result.ok) { onSaved(result.value); return; }
      setError(subjectError(result.error));
    } catch { if(mounted.current) setError("Couldn't save changes. Try again."); }
    finally { pending.current=false; if(mounted.current) setBusy(false); }
  }
  return <Modal transparent visible animationType="fade" onRequestClose={() => { if(!pending.current) onCancel(); }}>
    <KeyboardAvoidingView style={styles.backdrop} behavior={Platform.OS==='ios' ? 'padding' : 'height'}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.center}>
        <View accessibilityViewIsModal style={styles.dialog}>
          <Text accessibilityRole="header" style={styles.title}>{subject ? `Edit ${subject.displayName}` : 'Create subject'}</Text>
          <Text style={styles.label}>Subject name</Text>
          <TextInput accessibilityLabel="Subject name" autoFocus editable={!busy} value={name} onChangeText={setName} style={styles.input} autoCapitalize="sentences" returnKeyType="done" onSubmitEditing={() => { void submit(); }} />
          {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
          <ActionButton label={busy ? 'Saving…' : subject ? 'Save changes' : 'Create subject'} disabled={busy} onPress={() => { void submit(); }} />
          <CancelButton disabled={busy} onPress={onCancel} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  </Modal>;
}
export const subjectDialogStyles=StyleSheet.create({ backdrop:{ flex:1,backgroundColor:'#00000066' },center:{ flexGrow:1,justifyContent:'center',padding:20 },dialog:{ width:'100%',maxWidth:390,alignSelf:'center',padding:16,borderRadius:16,backgroundColor:colors.surface,gap:12 },title:{ ...type.compact,color:colors.text },body:{ ...type.body,color:colors.text },cancel:{ minHeight:48,borderWidth:1,borderColor:colors.border,borderRadius:8,justifyContent:'center',alignItems:'center',padding:12 },cancelText:{ ...type.card,color:colors.text } });
const styles=StyleSheet.create({ ...subjectDialogStyles,label:{ ...type.label,color:colors.secondary },input:{ ...type.body,color:colors.text,minHeight:48,borderWidth:1,borderColor:colors.border,borderRadius:8,paddingHorizontal:12,paddingVertical:10 },error:{ ...type.body,color:colors.danger } });
