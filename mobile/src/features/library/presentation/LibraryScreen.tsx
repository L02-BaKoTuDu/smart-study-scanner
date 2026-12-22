import { useCallback } from 'react';
import { SectionList, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import type { DocumentCursor, DocumentDetail, LibraryQueries } from '../domain/documents';
import { useLibraryPage } from './useLibraryPage';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import { Icon } from '../../../shared/ui/Icon';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { documentOcrLabel } from './documentOcrLabel';

export function LibraryScreen({ queries,subscribe,images,onAdd,onOpen,onPrivacy }: { queries:LibraryQueries; subscribe:(listener:() => void) => () => void; images?:ReadableImages; onAdd?:()=>void; onOpen?:(id:string)=>void;onPrivacy?:()=>void }) {
  const load=useCallback((after:DocumentCursor | null) => queries.list({ scope:{ kind:'all' },limit:30,after:after ?? undefined }),[queries]);
  const { state,retry,more }=useLibraryPage(load,subscribe);
  const { width,fontScale }=useWindowDimensions(),columns=width<360 || fontScale>1.3 ? 2 : 3;
  const sections: { title:string; data:DocumentDetail[][] }[]=[];
  if(state.kind==='ready') for(const item of state.items) {
    const title=new Date(item.capturedAt ?? item.createdAt).toLocaleDateString();
    let section=sections.at(-1);
    if(!section || section.title!==title) { section={ title,data:[] }; sections.push(section); }
    const row=section.data.at(-1); if(row && row.length<columns) row.push(item); else section.data.push([item]);
  }
  return <Screen><View style={styles.heading}><View style={{ flex:1 }}><Text accessibilityRole="header" style={styles.title}>Library</Text><Text style={styles.subtitle}>Photos on this device</Text></View></View>
    {onPrivacy&&<View style={{paddingHorizontal:16,paddingBottom:8}}><ActionButton label="Privacy & diagnostics" onPress={onPrivacy}/></View>}
    {state.kind==='loading' ? <Feedback title="Loading documents" loading /> : state.kind==='error' ? <Feedback title="Couldn't load documents" retry={retry} />
      : <SectionList sections={sections} maintainVisibleContentPosition={{ minIndexForVisible:0 }} keyExtractor={(row) => row[0].id} contentContainerStyle={styles.list} stickySectionHeadersEnabled={false} renderSectionHeader={({ section })=><Text accessibilityRole="header" style={styles.date}>{section.title}</Text>}
        ListEmptyComponent={<Feedback title="No documents yet" message="Your saved study material will appear here." />}
        renderItem={({ item:row }) => <View style={styles.row}>{row.map(item=><Pressable key={item.id} accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} disabled={!onOpen} onPress={()=>onOpen?.(item.id)} style={styles.tile}>{images && <PrivateImage image={item.image} reader={images} style={styles.thumbnail} />}<Text style={styles.card}>{item.title}</Text><Text style={styles.subtitle}>{item.subjectName ?? 'Uncategorized'}</Text><Text style={styles.subtitle}>{documentOcrLabel(item.ocrState)}</Text></Pressable>)}{Array.from({ length:columns-row.length },(_,index)=><View key={`space-${index}`} style={{ flex:1 }} />)}</View>}
        ListFooterComponent={state.next ? <View style={styles.footer}>{state.moreError && <Text accessibilityRole="alert" style={styles.subtitle}>Couldn't load more documents.</Text>}<ActionButton label={state.moreError ? 'Try loading more' : 'Load more'} onPress={more} disabled={state.moreBusy} /></View> : undefined} />}
    {onAdd && <Pressable accessibilityRole="button" accessibilityLabel="Add document" onPress={onAdd} style={styles.add}><Icon name="plus" color={colors.surface} /><Text style={styles.addText}>Document</Text></Pressable>}
  </Screen>;
}
const styles=StyleSheet.create({ heading:{ padding:16,gap:8,flexDirection:'row',alignItems:'center' },title:{ ...type.title,color:colors.text },subtitle:{ ...type.caption,color:colors.secondary },
  list:{ padding:16,paddingTop:0,paddingBottom:104 },date:{ ...type.card,color:colors.text,paddingVertical:12 },row:{ flexDirection:'row',gap:8,paddingBottom:16 },tile:{ flex:1,gap:4 },thumbnail:{ width:'100%',aspectRatio:4/3,borderRadius:8 },card:{ ...type.label,color:colors.text,minHeight:36 },footer:{ paddingVertical:16 },add:{ position:'absolute',right:16,bottom:16,minHeight:56,maxWidth:'90%',padding:16,gap:8,borderRadius:16,flexDirection:'row',alignItems:'center',backgroundColor:colors.primary },addText:{ ...type.card,color:colors.surface,flexShrink:1 } });
