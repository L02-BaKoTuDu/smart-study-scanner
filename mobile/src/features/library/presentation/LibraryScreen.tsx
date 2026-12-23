import { useCallback, type ReactNode } from 'react';
import { SectionList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { DocumentCursor, DocumentDetail, LibraryQueries } from '../domain/documents';
import { useLibraryPage } from './useLibraryPage';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import { Icon } from '../../../shared/ui/Icon';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { DocumentOcrStatus } from './DocumentOcrStatus';

type GridState={readonly kind:'loading'}|{readonly kind:'error'}|{
  readonly kind:'ready';readonly items:readonly DocumentDetail[];readonly next:DocumentCursor|null;
  readonly moreBusy:boolean;readonly moreError:boolean;readonly refreshError?:boolean;
};

export function LibraryScreen({ queries,subscribe,images,onAdd,onOpen }: { queries:LibraryQueries; subscribe:(listener:() => void) => () => void; images?:ReadableImages; onAdd?:()=>void; onOpen?:(id:string)=>void }) {
  const load=useCallback((after:DocumentCursor | null) => queries.list({ scope:{ kind:'all' },limit:30,after:after ?? undefined }),[queries]);
  const { state,retry,more }=useLibraryPage(load,subscribe);
  return <LibraryGrid state={state} retry={retry} more={more} images={images} onAdd={onAdd} onOpen={onOpen}/>;
}

/** Model-independent grid; composition supplies the shared Search use case. */
export function LibraryGrid({state,retry,more,images,onAdd,onOpen,toolbar,filtered=false}:{
  state:GridState;retry:()=>void;more:()=>void;images?:ReadableImages;onAdd?:()=>void;onOpen?:(id:string)=>void;toolbar?:ReactNode;filtered?:boolean;
}) {
  const { width,fontScale }=useWindowDimensions(),columns=fontScale>1.7?1:width<360 || fontScale>1.3 ? 2 : 3;
  const sections: { title:string; data:DocumentDetail[][] }[]=[];
  if(state.kind==='ready') for(const item of state.items) {
    const title=new Date(item.capturedAt ?? item.createdAt).toLocaleDateString();
    let section=sections.at(-1);
    if(!section || section.title!==title) { section={ title,data:[] }; sections.push(section); }
    const row=section.data.at(-1); if(row && row.length<columns) row.push(item); else section.data.push([item]);
  }
  return <Screen><View style={styles.heading}><View style={{ flex:1 }}><Text accessibilityRole="header" style={styles.title}>Library</Text><Text style={styles.subtitle}>Photos on this device</Text></View></View>
    {toolbar}
    {state.kind==='loading' ? <Feedback title="Loading documents" loading /> : state.kind==='error' ? <Feedback title="Couldn't load documents" icon="warning" tone="danger" retry={retry} />
      : <SectionList keyboardShouldPersistTaps="handled" sections={sections} maintainVisibleContentPosition={{ minIndexForVisible:0 }} keyExtractor={(row) => row[0].id} contentContainerStyle={styles.list} stickySectionHeadersEnabled={false} renderSectionHeader={({ section })=><Text accessibilityRole="header" style={styles.date}>{section.title}</Text>}
        ListHeaderComponent={state.refreshError?<Feedback title="Couldn't refresh documents" message="Showing the last results. Try again." icon="warning" tone="danger" retry={retry}/>:undefined}
        ListEmptyComponent={<Feedback icon={filtered?'search':'empty'} title={filtered?'No results':'No documents yet'} message={filtered?'No documents match this keyword and date filter. Clear the search or dates to see more.':'Your saved study material will appear here.'} />}
        renderItem={({ item:row }) => <View style={styles.row}>{row.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} disabled={!onOpen} onPress={()=>onOpen?.(item.id)} style={styles.tile}>{images && <PrivateImage image={item.image} reader={images} style={styles.thumbnail} />}<Text style={styles.card}>{item.title}</Text><Text style={styles.subtitle}>{item.subjectName ?? 'Uncategorized'}</Text><DocumentOcrStatus state={item.ocrState}/></Pressable>)}{Array.from({ length:columns-row.length },(_,index)=><View key={`space-${index}`} style={{ flex:1 }} />)}</View>}
        ListFooterComponent={state.next ? <View style={styles.footer}>{state.moreError && <Text accessibilityRole="alert" style={styles.subtitle}>Couldn't load more documents.</Text>}<ActionButton label={state.moreError ? 'Try loading more' : 'Load more'} onPress={more} disabled={state.moreBusy} /></View> : undefined} />}
    {onAdd && <Pressable accessibilityRole="button" accessibilityLabel="Add document" onPress={onAdd} style={styles.add}><Icon name="plus" color={colors.surface} /><Text style={styles.addText}>Document</Text></Pressable>}
  </Screen>;
}
const styles=StyleSheet.create({ heading:{ padding:16,gap:8,flexDirection:'row',alignItems:'center' },title:{ ...type.title,color:colors.text },subtitle:{ ...type.caption,color:colors.secondary },
  list:{ padding:16,paddingTop:0,paddingBottom:104 },date:{ ...type.card,color:colors.text,paddingVertical:12 },row:{ flexDirection:'row',gap:8,paddingBottom:16 },tile:{ flex:1,gap:4 },thumbnail:{ width:'100%',aspectRatio:4/3,borderRadius:8 },card:{ ...type.label,color:colors.text,minHeight:36 },footer:{ paddingVertical:16 },add:{ position:'absolute',right:16,bottom:16,minHeight:56,maxWidth:'90%',padding:16,gap:8,borderRadius:16,flexDirection:'row',alignItems:'center',backgroundColor:colors.primary },addText:{ ...type.card,color:colors.surface,flexShrink:1 } });
