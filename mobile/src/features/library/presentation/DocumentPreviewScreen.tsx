import { useEffect, useState } from 'react';
import { AppState, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { DocumentDetail, LibraryQueries } from '../domain/documents';
import type { LibraryError } from '../domain/ocrWork';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import { Screen } from '../../../shared/ui/Screen';
import { IconButton } from '../../../shared/ui/IconButton';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import type { Result } from '../../../core/contracts/result';
import { documentOcrLabel } from './documentOcrLabel';

type Retry = (id: string) => Promise<Result<void, LibraryError>>;

export function DocumentPreviewScreen({ id, queries, images, subscribe, onBack, onRetryOcr }: {
  id: string; queries: LibraryQueries; images: ReadableImages;
  subscribe: (listener: () => void) => () => void; onBack: () => void; onRetryOcr?: Retry;
}) {
  const [state,setState]=useState<{ id:string; kind:'loading'|'error'|'missing' } | { id:string; kind:'ready'; document:DocumentDetail }>({ id,kind:'loading' });
  const [attempt,setAttempt]=useState(0);
  const [retry,setRetry]=useState<'idle' | 'busy' | 'accepted' | 'rejected'>( 'idle');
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
  // A retry is a request, not a promise of text: only an accepted requeue is reported.
  const requestRetry = async () => {
    if (!onRetryOcr || retry==='busy') return;
    setRetry('busy');
    try { const result=await onRetryOcr(id); setRetry(result.ok ? 'accepted' : 'rejected'); }
    catch { setRetry('rejected'); }
  };
  const current=state.id===id ? state : { kind:'loading' as const };
  const document = current.kind==='ready' ? current.document : null;
  const retryable = document?.ocrState==='failed' || document?.ocrState==='no_text';
  return <Screen><View style={s.heading}><IconButton name="back" label="Back to documents" onPress={onBack} /><View style={{ flex:1 }}><Text accessibilityRole="header" style={s.title}>Document Preview</Text>{document && <Text style={s.caption}>{document.title} · {document.subjectName ?? 'Uncategorized'}</Text>}</View></View>
    {current.kind==='loading' ? <Feedback title="Loading document" loading /> : current.kind==='missing' ? <Feedback title="Document not found" message="It may have been deleted. Go back to your documents." /> : current.kind==='error' ? <Feedback title="Couldn't open document" retry={() => setAttempt(n=>n+1)} />
      : document && <ScrollView contentContainerStyle={s.content}>
        {/* The saved original is leased from private storage, so it opens while OCR runs or after a failure. */}
        <PrivateImage image={document.image} reader={images} fit="contain" style={s.image} />
        <Text style={s.caption}>Saved {new Date(document.createdAt).toLocaleDateString()} · 1 photo · {document.source === 'camera' ? 'Camera' : 'Gallery'}</Text>
        <Text style={s.title}>Recognized Text</Text>
        <View style={s.notice}>
          <Text style={s.body}>{documentOcrLabel(document.ocrState)}</Text>
          <Text style={s.caption}>{ocrExplanation(document)}</Text>
          {retryable && onRetryOcr && <ActionButton label={document.ocrState==='failed' ? 'Retry OCR' : 'Try OCR again'} disabled={retry==='busy'} onPress={() => { void requestRetry(); }} />}
          {retry==='accepted' && <Text accessibilityRole="alert" style={s.caption}>Retry queued. Text recognition runs in the foreground; this document will update when it finishes.</Text>}
          {retry==='rejected' && <Text accessibilityRole="alert" style={s.caption}>Retry was not accepted. It may already be queued or processing.</Text>}
        </View>
      </ScrollView>}
  </Screen>;
}
function ocrExplanation(document: DocumentDetail) {
  switch (document.ocrState) {
    case 'completed': return document.ocrText ?? '';
    case 'no_text': return 'No text was detected. Your saved photo remains available.';
    case 'failed': return 'Text recognition failed for this photo. Your saved photo remains available.';
    case 'processing': return 'Text recognition is running. Your photo is already saved.';
    default: return 'Your photo is saved on this device. Text recognition is not available in this pre-integration build.';
  }
}
const s=StyleSheet.create({ heading:{ padding:8,flexDirection:'row',alignItems:'center',gap:8 },title:{ ...type.compact,color:colors.text },caption:{ ...type.caption,color:colors.secondary },content:{ padding:16,gap:16,paddingBottom:40 },image:{ width:'100%',height:350,borderRadius:12 },body:{ ...type.body,color:colors.text },notice:{ borderWidth:1,borderColor:colors.border,padding:16,borderRadius:8,gap:8 } });
