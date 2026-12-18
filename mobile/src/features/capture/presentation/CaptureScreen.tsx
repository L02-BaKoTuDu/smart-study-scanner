import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Alert, BackHandler, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import type { CaptureSession } from '../domain/CaptureSession';
import type { CaptureError } from '../domain/CaptureMedia';
import type { CameraAccess } from '../domain/CameraAccess';
import type { DraftImageRef } from '../../../core/contracts/images';
import type { Result } from '../../../core/contracts/result';
import type { LibraryQueries, SubjectCommands, SubjectQueries, SubjectCursor, SubjectSummary } from '../../library';
import { SubjectEditor } from '../../library/ui';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { ActionButton } from '../../../shared/ui/Feedback';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import { Icon } from '../../../shared/ui/Icon';
import { colors, type } from '../../../shared/theme/tokens';
import { CameraPanel } from './CameraPanel';
import { CropEditor } from './CropEditor';

type Step='source'|'camera'|'review'|'crop'|'save'|'subjects';
export type CaptureResource={ readonly session:CaptureSession; readonly camera:CameraAccess; importCamera(uri:string):Promise<Result<DraftImageRef,CaptureError>>; dispose():Promise<void> };
export function Secondary({ label,onPress,disabled=false,displayLabel=label }: { label:string; onPress:()=>void; disabled?:boolean; displayLabel?:string }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={[s.secondary,{ opacity:disabled ? 0.4 : 1 }]}><Text style={s.secondaryText}>{displayLabel}</Text></Pressable>;
}
export function CaptureScreen({ resource,images,queries,subjectQueries,subjects,onCancel,onSaved,onBatch }: { resource:CaptureResource; images:ReadableImages; queries:LibraryQueries; subjectQueries:SubjectQueries; subjects:SubjectCommands; onCancel:()=>void; onSaved:(id:string)=>void; onBatch?:()=>void }) {
  const { session }=resource,state=useSyncExternalStore(session.subscribe,session.getSnapshot),[step,setStep]=useState<Step>('source'),[creating,setCreating]=useState(false),[subjectName,setSubjectName]=useState('Uncategorized');
  const mounted=useRef(true),navigated=useRef(false);
  useEffect(()=>{ mounted.current=true; return ()=>{ mounted.current=false; }; },[]);
  useEffect(()=>{ if(state.savedId && !navigated.current) { navigated.current=true; onSaved(state.savedId); } },[state.savedId,onSaved]);
  useEffect(()=>{
    let active=true;
    if(!state.subjectId) return;
    // The origin ID is not a display name. Resolve the selected subject through public data.
    void subjectQueries.get(state.subjectId).then(result=>{ if(active) setSubjectName(result.ok ? result.value.displayName : 'Subject unavailable — choose another'); }).catch(()=>{ if(active) setSubjectName('Subject unavailable — choose another'); });
    return ()=>{ active=false; };
  },[state.subjectId,subjectQueries]);
  function close() {
    if(state.busy) return;
    if(!state.image) { onCancel(); return; }
    Alert.alert(state.uncertain ? 'Close this draft?' : 'Discard this draft?',state.uncertain ? 'A save may already exist. Check your Library before adding it again.' : 'The unsaved image and details will be discarded.',[{ text:'Keep editing',style:'cancel' },{ text:'Close draft',style:'destructive',onPress:onCancel }]);
  }
  function back() {
    if(state.busy) return;
    if(step==='crop') setStep('review');
    else if(step==='subjects') setStep('save');
    else if(step==='save' && !state.uncertain) setStep('review');
    else if(step==='camera' && state.image) setStep('review');
    else close();
  }
  useEffect(()=>{ const handler=BackHandler.addEventListener('hardwareBackPress',()=>{ if(creating) return false; back(); return true; }); return ()=>handler.remove(); });
  async function gallery() {
    await session.pickGallery(); if(!mounted.current) return;
    if(session.getSnapshot().image) setStep('review');
  }
  const dark=step==='review',title=step==='source' ? 'Add document' : step==='camera' ? 'Camera Capture' : step==='review' ? 'Review Image' : step==='crop' ? 'Crop' : step==='subjects' ? 'Choose Subject' : 'Save Document';
  return <SafeAreaView edges={['top','left','right','bottom']} style={[s.screen,{ backgroundColor:dark ? colors.viewer : colors.surface }]}><StatusBar style={dark ? 'light' : 'dark'} />
    <View style={s.header}><Pressable accessibilityRole="button" accessibilityLabel="Back" accessibilityState={{ disabled:state.busy }} disabled={state.busy} onPress={back} style={s.back}><Icon name="back" color={dark ? colors.surface : colors.text} /></Pressable><View style={{ flex:1 }}><Text accessibilityRole="header" style={[s.title,{ color:dark ? colors.surface : colors.text }]}>{title}</Text>{step==='save' && <Text style={s.caption}>Name it and choose where it belongs</Text>}{step==='camera' && <Text style={s.caption}>Keep the page inside the guide</Text>}</View></View>
    {step==='source' ? <View style={s.source}><View style={s.sheet}><Text style={s.section}>Add document</Text><ActionButton label="Take a photo" disabled={state.busy} onPress={()=>setStep('camera')} /><Secondary label={state.busy ? 'Preparing photo…' : 'Choose photo'} disabled={state.busy} onPress={()=>{ void gallery(); }} />{onBatch && <Secondary label="Batch import / Resume batch" disabled={state.busy} onPress={onBatch} />}<Secondary label="Cancel" disabled={state.busy} onPress={close} />{state.error && <Text accessibilityRole="alert" style={s.error}>{state.error}</Text>}</View></View>
      : step==='camera' ? <><CameraPanel access={resource.camera} busy={state.busy} onGallery={()=>{ void gallery(); }} onCapture={async take=>{
        await session.acceptCamera(async()=>{ const uri=await take(); return uri ? resource.importCamera(uri) : { ok:false,error:{ code:'FileUnavailable' } }; });
        if(mounted.current && session.getSnapshot().image && !session.getSnapshot().error) setStep('review');
      }} />{state.error && <Text accessibilityRole="alert" style={[s.error,{ padding:16 }]}>{state.error}</Text>}</>
        : step==='review' && state.image ? <><PrivateImage image={state.image} reader={images} fit="contain" style={{ flex:1,width:'100%' }} /><View style={s.toolbar}>{([{ icon:'crop',label:'Crop',action:()=>setStep('crop') },{ icon:'rotate',label:'Rotate',action:()=>{ void session.transform({ kind:'rotate' }); } },{ icon:'camera',label:state.source==='camera' ? 'Retake' : 'Change photo',action:()=>{ if(state.source==='camera') setStep('camera'); else void gallery(); } }] as const).map(tool=><Pressable key={tool.icon} accessibilityRole="button" accessibilityLabel={tool.label} accessibilityState={{ disabled:state.busy }} disabled={state.busy} onPress={tool.action} style={s.tool}><Icon name={tool.icon} color={colors.surface} /><Text style={s.toolText}>{tool.label}</Text></Pressable>)}</View>{state.error && <Text accessibilityRole="alert" style={[s.error,{ color:'#fca5a5',padding:12 }]}>{state.error}</Text>}<View style={s.footer}><ActionButton label={state.busy ? 'Preparing image…' : 'Continue'} disabled={state.busy} onPress={()=>setStep('save')} /></View></>
          : step==='crop' && state.image ? <ScrollView keyboardShouldPersistTaps="handled"><CropEditor image={state.image} images={images} busy={state.busy} onDone={rect=>{ void session.transform({ kind:'crop',rect }).then(()=>{ if(mounted.current && !session.getSnapshot().error) setStep('review'); }); }} />{state.error && <Text accessibilityRole="alert" style={s.error}>{state.error}</Text>}</ScrollView>
            : step==='subjects' ? <SubjectPicker queries={queries} selected={state.subjectId} onSelect={subject=>{ session.setSubject(subject?.id ?? null); setSubjectName(subject?.displayName ?? 'Uncategorized'); setStep('save'); }} onCreate={()=>setCreating(true)} />
              : step==='save' && state.image ? <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS==='ios' ? 'padding' : 'height'}><ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={s.form}><PrivateImage image={state.image} reader={images} fit="contain" style={s.thumbnail} /><Text style={s.label}>Document title</Text><TextInput accessibilityLabel="Document title" value={state.title} editable={!state.busy && !state.uncertain} onChangeText={value=>session.setTitle(value)} style={s.input} autoCapitalize="sentences" /><View style={s.inline}><Secondary label="Clear title" disabled={state.busy || state.uncertain} onPress={()=>session.setTitle('')} /><Secondary label="Use suggested title" disabled={state.busy || state.uncertain} onPress={()=>session.setTitle(session.suggestedTitle())} /></View><Text style={s.label}>Subject</Text><Secondary label={state.subjectId ? subjectName : 'Uncategorized'} disabled={state.busy || state.uncertain} onPress={()=>setStep('subjects')} /><Secondary label="+ Create subject" disabled={state.busy || state.uncertain} onPress={()=>setCreating(true)} /><Text style={s.section}>Recognized Text</Text><Text style={s.body}>OCR unavailable</Text><Text style={s.caption}>Text recognition is not available in this pre-integration build. You can save and browse the photo offline.</Text><Text style={s.caption}>1 image · Original dimensions · Stored on this device</Text>{state.error && <Text accessibilityRole="alert" style={s.error}>{state.error}</Text>}</ScrollView><View style={s.footer}><ActionButton label={state.busy ? 'Saving…' : state.error ? 'Retry Save' : 'Save document'} disabled={state.busy} onPress={()=>{ void session.save(); }} /></View></KeyboardAvoidingView> : null}
    {creating && <SubjectEditor commands={subjects} onCancel={()=>setCreating(false)} onSaved={subject=>{ session.setSubject(subject.id); setSubjectName(subject.displayName); setCreating(false); setStep('save'); }} />}
  </SafeAreaView>;
}

export function SubjectPicker({ queries,selected,onSelect,onCreate }: { queries:LibraryQueries; selected:string|null; onSelect:(subject:SubjectSummary|null)=>void; onCreate:()=>void }) {
  const [items,setItems]=useState<readonly SubjectSummary[]>([]),[next,setNext]=useState<SubjectCursor|null>(null),[busy,setBusy]=useState(true),[error,setError]=useState(false),[attempt,setAttempt]=useState(0);
  const alive=useRef(true),pending=useRef(false);
  useEffect(()=>{ alive.current=true; return ()=>{ alive.current=false; }; },[]);
  async function load(after?:SubjectCursor) {
    if(pending.current) return; pending.current=true; setBusy(true); setError(false);
    try { const result=await queries.subjects({ limit:30,after }); if(!alive.current) return;
      if(result.ok) { setItems(previous=>after ? [...previous,...result.value.items.filter(item=>!previous.some(old=>old.id===item.id))] : result.value.items); setNext(result.value.next); } else setError(true);
    } catch { if(alive.current) setError(true); } finally { pending.current=false; if(alive.current) setBusy(false); }
  }
  useEffect(()=>{ void load(); },[queries,attempt]);
  return <ScrollView contentContainerStyle={s.form}><Secondary label={`Uncategorized${selected===null ? ' · selected' : ''}`} onPress={()=>onSelect(null)} />{items.map(subject=><Secondary key={subject.id} label={`${subject.displayName}${subject.id===selected ? ' · selected' : ''}`} onPress={()=>onSelect(subject)} />)}{busy && <Text style={s.caption}>Loading subjects…</Text>}{error ? <><Text accessibilityRole="alert" style={s.error}>Could not load subjects.</Text><Secondary label="Retry subjects" onPress={()=>setAttempt(value=>value+1)} /></> : next && <Secondary label="More subjects" disabled={busy} onPress={()=>{ void load(next); }} />}<Secondary label="+ Create subject" onPress={onCreate} /></ScrollView>;
}
const s=StyleSheet.create({ screen:{ flex:1 },header:{ minHeight:64,padding:8,flexDirection:'row',gap:8,alignItems:'center' },back:{ width:48,height:48,justifyContent:'center',alignItems:'center' },title:{ ...type.compact,color:colors.text },caption:{ ...type.caption,color:colors.secondary },section:{ ...type.card,color:colors.text },body:{ ...type.body,color:colors.text },label:{ ...type.label,color:colors.secondary },source:{ flex:1,justifyContent:'flex-end',padding:20,backgroundColor:'#00000066' },sheet:{ borderRadius:16,padding:20,gap:12,backgroundColor:colors.surface },secondary:{ minHeight:48,padding:12,borderWidth:1,borderColor:colors.border,borderRadius:8,justifyContent:'center',alignItems:'center',flexShrink:1 },secondaryText:{ ...type.card,color:colors.text,textAlign:'center' },form:{ padding:16,gap:12,paddingBottom:32 },thumbnail:{ width:'100%',height:136,borderRadius:12 },input:{ ...type.body,color:colors.text,minHeight:48,borderWidth:1,borderColor:colors.border,borderRadius:8,padding:12 },inline:{ flexDirection:'row',gap:8,flexWrap:'wrap' },toolbar:{ flexDirection:'row',padding:16,gap:16 },tool:{ flex:1,minHeight:64,gap:4,justifyContent:'center',alignItems:'center' },toolText:{ ...type.label,color:colors.surface,textAlign:'center' },footer:{ padding:16,backgroundColor:colors.surface },error:{ ...type.body,color:colors.danger } });
