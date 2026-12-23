import { useEffect, useRef, useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import type { Subject, SubjectCommands, SubjectQueries } from '../domain/subjects';
import type { SubjectSummary } from '../domain/documents';
import { SubjectEditor, CancelButton, subjectError, subjectDialogStyles as s } from './SubjectEditor';
import { colors, type } from '../../../shared/theme/tokens';

/** Snapshot IDs/revisions, never row indexes or prototype pixel offsets. */
export function SubjectActions({ target,commands,queries,onClose,onSaved }: { target:SubjectSummary; commands:SubjectCommands; queries:SubjectQueries; onClose:()=>void;onSaved?:(subject:Subject)=>void }) {
  const [mode,setMode]=useState<'options'|'delete'|'edit'>('options'),[subject,setSubject]=useState<Awaited<ReturnType<SubjectQueries['get']>>|null>(null),[error,setError]=useState<string|null>(null),[busy,setBusy]=useState(false);
  const pending=useRef(false),alive=useRef(true);
  useEffect(() => { alive.current=true; return () => { alive.current=false; }; },[]);
  async function edit() {
    if(pending.current) return; pending.current=true; setBusy(true); setError(null);
    try { const value=await queries.get(target.id); if(!alive.current) return; if(value.ok) { setSubject(value); setMode('edit'); } else setError(subjectError(value.error)); }
    catch { if(alive.current) setError("Couldn't load this subject. Try again."); }
    finally { pending.current=false; if(alive.current) setBusy(false); }
  }
  async function remove() {
    if(pending.current) return; pending.current=true; setBusy(true); setError(null);
    try { const value=await commands.delete(target.id,target.revision); if(!alive.current) return; if(value.ok) onClose(); else setError(subjectError(value.error)); }
    catch { if(alive.current) setError("Couldn't delete this subject. Try again."); }
    finally { pending.current=false; if(alive.current) setBusy(false); }
  }
  if(mode==='edit' && subject?.ok) return <SubjectEditor subject={subject.value} commands={commands} onSaved={saved=>{onClose();onSaved?.(saved);}} onCancel={onClose} />;
  return <Modal visible transparent animationType="fade" onRequestClose={() => { if(!pending.current) onClose(); }}><View style={s.backdrop}><ScrollView contentContainerStyle={s.center} keyboardShouldPersistTaps="handled"><View accessibilityViewIsModal style={[s.dialog,{ borderRadius:8 }]}>
    <Text accessibilityRole="header" style={s.title}>{mode==='delete' ? 'Delete subject?' : target.displayName}</Text>
    {mode==='delete' ? <><Text style={s.body}>Delete <Text style={type.card}>{target.displayName}</Text>? Documents will be kept and moved to Uncategorized.</Text><Pressable accessibilityRole="button" accessibilityLabel="Delete subject" disabled={busy} accessibilityState={{ disabled:busy }} style={[s.cancel,{ backgroundColor:colors.danger,opacity:busy ? 0.4 : 1 }]} onPress={() => { void remove(); }}><Text style={{ ...type.card,color:colors.surface }}>{busy ? 'Deleting…' : 'Delete subject'}</Text></Pressable></>
      : <><Pressable accessibilityRole="button" accessibilityLabel="Edit subject" disabled={busy} style={s.cancel} onPress={() => { void edit(); }}><Text style={s.cancelText}>{busy ? 'Loading…' : 'Edit subject'}</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Delete subject" disabled={busy} style={s.cancel} onPress={() => setMode('delete')}><Text style={{ ...type.card,color:colors.danger }}>Delete subject</Text></Pressable></>}
    {error && <Text accessibilityRole="alert" style={{ ...type.body,color:colors.danger }}>{error}</Text>}
    <CancelButton disabled={busy} onPress={onClose} />
  </View></ScrollView></View></Modal>;
}
