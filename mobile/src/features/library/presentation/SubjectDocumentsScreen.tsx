import { useCallback, useEffect, useState } from 'react';
import { AppState, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { DocumentCursor, DocumentDetail, DocumentManagement, LibraryQueries } from '../domain/documents';
import type { Subject, SubjectCommands, SubjectQueries } from '../domain/subjects';
import { useLibraryPage } from './useLibraryPage';
import { SubjectActions } from './SubjectActions';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { IconButton } from '../../../shared/ui/IconButton';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { colors, type } from '../../../shared/theme/tokens';
import { DocumentOcrStatus } from './DocumentOcrStatus';
import { SubjectSavedFeedback } from './SubjectSavedFeedback';
import { Icon } from '../../../shared/ui/Icon';
import { DocumentActions } from './DocumentActions';

export function SubjectDocumentsScreen({ id,queries,subjectQueries,commands,images,subscribe,onBack,onAdd,onOpen,onSearch,management }: { id:string; queries:LibraryQueries; subjectQueries:SubjectQueries; commands:SubjectCommands; images:ReadableImages; subscribe:(listener:()=>void)=>()=>void; onBack:()=>void; onAdd?:()=>void; onOpen?:(id:string)=>void; onSearch?:()=>void; management?:DocumentManagement }) {
  const [header,setHeader]=useState<{ id:string; subject:Subject|null; kind:'ready'|'error'|'missing' }|null>(null),[options,setOptions]=useState(false),[attempt,setAttempt]=useState(0);
  const [documentOptions,setDocumentOptions]=useState<DocumentDetail|null>(null);
  const [saved,setSaved]=useState<{id:string;name:string}|null>(null);
  const virtual=id==='uncategorized';
  useEffect(() => {
    let alive=true,generation=0;
    const refresh=async () => { const token=++generation; try {
      const result=virtual ? await queries.uncategorizedCount() : await subjectQueries.get(id);
      if(!alive || token!==generation) return;
      if(!result.ok) { setHeader({ id,subject:null,kind:result.error.code==='NotFound' || result.error.code==='Validation' ? 'missing' : 'error' }); return; }
      setHeader({ id,kind:'ready',subject:typeof result.value==='number' ? { id,displayName:'Uncategorized',normalizedName:'',code:null,color:null,description:null,createdAt:0,updatedAt:0,revision:0,count:result.value } : result.value });
    } catch { if(alive && token===generation) setHeader({ id,subject:null,kind:'error' }); } };
    const reload=() => { void refresh(); },unsubscribe=subscribe(reload),lifecycle=AppState.addEventListener('change',state => { if(state==='active') reload(); });
    reload(); return () => { alive=false; generation++; unsubscribe(); lifecycle.remove(); };
  },[id,virtual,queries,subjectQueries,subscribe,attempt]);
  const load=useCallback((after:DocumentCursor|null) => queries.list({ scope:virtual ? { kind:'uncategorized' } : { kind:'subject',id },limit:30,after:after ?? undefined }),[id,virtual,queries]);
  const { state,retry,more }=useLibraryPage(load,subscribe),current=header?.id===id ? header : null;
  const subject=current?.subject;
  return <Screen><View style={s.heading}><IconButton name="back" label="Back to Subjects" onPress={onBack} /><View style={{ flex:1 }}><Text accessibilityRole="header" style={s.title}>{subject?.displayName ?? 'Subject'}</Text>{subject && <Text style={s.caption}>{subject.count} {subject.count===1 ? 'document' : 'documents'}</Text>}</View>{subject && onAdd && <IconButton name="plus" label="Add document" onPress={onAdd} />}{subject && !virtual && <IconButton name="more" label={`Options for ${subject.displayName}`} onPress={() => setOptions(true)} />}</View>
    {subject&&onSearch&&!virtual&&<Pressable accessibilityRole="button" accessibilityLabel="Search in this subject" onPress={onSearch} style={s.search}><Icon name="search" size={20}/><Text style={s.caption}>Search in this subject</Text></Pressable>}
    {!current ? <Feedback title="Loading subject" loading /> : current.kind==='missing' ? <Feedback title="Subject not found" icon="folder" message="It may have been deleted. Your documents are kept in Uncategorized." /> : current.kind==='error' ? <Feedback title="Couldn't load subject" icon="warning" tone="danger" retry={() => setAttempt(n => n+1)} />
      : state.kind==='loading' ? <Feedback title="Loading documents" loading /> : state.kind==='error' ? <Feedback title="Couldn't load documents" icon="warning" tone="danger" retry={retry} />
        : <FlatList data={state.items} maintainVisibleContentPosition={{ minIndexForVisible:0 }} keyExtractor={item => item.id} contentContainerStyle={s.list} ListEmptyComponent={<Feedback title="No documents yet" icon="empty" message="Documents assigned here will appear in this subject." />} renderItem={({ item }) => <View style={s.row}>
          <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} disabled={!onOpen} onPress={()=>onOpen?.(item.id)} style={s.item}>
            <PrivateImage image={item.image} reader={images} style={s.thumbnail} /><View style={{ flex:1 }}><Text style={s.name}>{item.title}</Text><Text style={s.caption}>{item.subjectName ?? 'Uncategorized'}</Text><DocumentOcrStatus state={item.ocrState}/></View>
          </Pressable>
          {management && <IconButton name="more" label={`Document options for ${item.title}`} onPress={() => setDocumentOptions(item)} />}
        </View>}
          ListFooterComponent={state.next ? <View style={{ padding:16 }}>{state.moreError && <Text accessibilityRole="alert" style={s.caption}>Couldn't load more documents.</Text>}<ActionButton label="Load more" disabled={state.moreBusy} onPress={more} /></View> : undefined} />}
    {options && subject && !virtual && <SubjectActions key={subject.id} target={subject} queries={subjectQueries} commands={commands} onSaved={value=>setSaved({id,name:value.displayName})} onClose={() => setOptions(false)} />}
    {saved?.id===id&&<SubjectSavedFeedback name={saved.name} onClose={()=>{setSaved(null);onBack();}}/>}
    {documentOptions && management && <DocumentActions target={documentOptions} initial="menu" queries={queries} management={management} onClose={() => setDocumentOptions(null)} />}
  </Screen>;
}
const s=StyleSheet.create({ heading:{ minHeight:64,paddingHorizontal:8,paddingVertical:8,gap:8,flexDirection:'row',alignItems:'center' },search:{marginHorizontal:16,marginBottom:12,padding:12,minHeight:48,borderRadius:8,borderWidth:1,borderColor:colors.border,flexDirection:'row',alignItems:'center',gap:8},title:{ ...type.compact,color:colors.text },caption:{ ...type.caption,color:colors.secondary },name:{ ...type.card,color:colors.text },list:{ paddingHorizontal:16 },row:{ paddingVertical:12,gap:12,flexDirection:'row',alignItems:'center',borderBottomWidth:1,borderBottomColor:colors.border },item:{ flex:1,flexDirection:'row',gap:12,alignItems:'center' },thumbnail:{ width:64,height:64,borderRadius:8 } });
