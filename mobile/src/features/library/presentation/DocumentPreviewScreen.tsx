import { useEffect, useState } from 'react';
import { AppState, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { DocumentDetail, LibraryQueries } from '../domain/documents';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import { Screen } from '../../../shared/ui/Screen';
import { IconButton } from '../../../shared/ui/IconButton';
import { Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import { documentOcrLabel } from './documentOcrLabel';

export function DocumentPreviewScreen({ id, queries, images, subscribe, onBack }: { id: string; queries: LibraryQueries; images: ReadableImages; subscribe: (listener: () => void) => () => void; onBack: () => void }) {
  const [state,setState]=useState<{ id:string; kind:'loading'|'error'|'missing'; document?:never } | { id:string; kind:'ready'; document:DocumentDetail }>({ id,kind:'loading' });
  const [attempt,setAttempt]=useState(0);
  useEffect(() => {
    let active=true,generation=0;
    const refresh=async () => { const token=++generation; try {
      const result=await queries.get(id);
      if (!active || token!==generation) return;
      setState(result.ok ? { id,kind:'ready',document:result.value } : { id,kind:result.error.code==='NotFound' || result.error.code==='AlreadyDeleted' || result.error.code==='Validation' ? 'missing' : 'error' });
    } catch { if(active && token===generation) setState({ id,kind:'error' }); } };
    const reload=() => { void refresh(); },stop=subscribe(reload),lifecycle=AppState.addEventListener('change',state => { if(state==='active') reload(); });
    reload(); return () => { active=false; generation++; stop(); lifecycle.remove(); };
  },[id,queries,subscribe,attempt]);
  const current=state.id===id ? state : { kind:'loading' as const };
  return <Screen><View style={s.heading}><IconButton name="back" label="Back to documents" onPress={onBack} /><View style={{ flex:1 }}><Text accessibilityRole="header" style={s.title}>Document Preview</Text>{current.kind==='ready' && <Text style={s.caption}>{current.document.title} · {current.document.subjectName ?? 'Uncategorized'}</Text>}</View></View>
    {current.kind==='loading' ? <Feedback title="Loading document" loading /> : current.kind==='missing' ? <Feedback title="Document not found" message="It may have been deleted. Go back to your documents." /> : current.kind==='error' ? <Feedback title="Couldn't open document" retry={() => setAttempt(n=>n+1)} />
      : current.kind==='ready' && <ScrollView contentContainerStyle={s.content}><PrivateImage image={current.document.image} reader={images} fit="contain" style={s.image} /><Text style={s.caption}>Saved {new Date(current.document.createdAt).toLocaleDateString()} · 1 photo · {current.document.source === 'camera' ? 'Camera' : 'Gallery'}</Text><Text style={s.title}>Recognized Text</Text>
        <View style={s.notice}><Text style={s.body}>{documentOcrLabel(current.document.ocrState)}</Text><Text style={s.caption}>{current.document.ocrState==='completed' && current.document.ocrText ? current.document.ocrText : current.document.ocrState==='no_text' ? 'No text was detected. Your saved photo remains available.' : 'Your photo is saved on this device. Text recognition is not available in this pre-integration build.'}</Text></View></ScrollView>}
  </Screen>;
}
const s=StyleSheet.create({ heading:{ padding:8,flexDirection:'row',alignItems:'center',gap:8 },title:{ ...type.compact,color:colors.text },caption:{ ...type.caption,color:colors.secondary },content:{ padding:16,gap:16,paddingBottom:40 },image:{ width:'100%',height:350,borderRadius:12 },body:{ ...type.body,color:colors.text },notice:{ borderWidth:1,borderColor:colors.border,padding:16,borderRadius:8,gap:8 } });
