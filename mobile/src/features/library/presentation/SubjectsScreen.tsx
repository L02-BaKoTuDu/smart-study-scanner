import { useCallback, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import type { LibraryQueries, SubjectCursor, SubjectSort, SubjectSummary } from '../domain/documents';
import type { SubjectCommands, SubjectQueries } from '../domain/subjects';
import { useLibraryPage } from './useLibraryPage';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import { ok } from '../../../core/contracts/result';
import { IconButton } from '../../../shared/ui/IconButton';
import { Icon } from '../../../shared/ui/Icon';
import { SubjectEditor } from './SubjectEditor';
import { SubjectActions } from './SubjectActions';
import { SubjectSavedFeedback } from './SubjectSavedFeedback';

export function SubjectsScreen({ queries,commands,subjectQueries,subscribe,onBack,onOpen,onCatalog }: { queries:LibraryQueries; commands?:SubjectCommands; subjectQueries?:SubjectQueries; subscribe:(listener:() => void) => () => void; onBack?:() => void; onOpen?:(id:string) => void; onCatalog?:()=>void }) {
  const [sort,setSort]=useState<SubjectSort>('name-asc'),[creating,setCreating]=useState(false),[target,setTarget]=useState<SubjectSummary|null>(null);
  const [savedName,setSavedName]=useState<string|null>(null);
  const load=useCallback(async (after:SubjectCursor | null) => {
    const result=await queries.subjects({ limit:30,after:after ?? undefined,sort });
    if (!result.ok || after) return result;
    const count=await queries.uncategorizedCount(); if (!count.ok) return count;
    const uncategorized:SubjectSummary={ id:'uncategorized',displayName:'Uncategorized',count:count.value,revision:0 };
    return ok({ items:[uncategorized,...result.value.items],next:result.value.next });
  },[queries,sort]);
  const { state,retry,more }=useLibraryPage(load,subscribe);
  return <Screen><View style={styles.heading}>{onBack && <IconButton name="back" label="Back to Library" onPress={onBack} />}<View style={styles.headingText}><Text accessibilityRole="header" style={styles.title}>Subjects</Text><Text style={styles.subtitle}>Keep your study material organized</Text></View></View>
    {onCatalog && <ActionButton label="Import sample subjects" onPress={onCatalog} />}
    <View style={styles.sorts}>{(['name','created'] as const).map(key => <Pressable key={key} accessibilityRole="button" accessibilityLabel={`Sort by ${key==='name' ? 'Name' : 'Created'}`} accessibilityState={{ selected:sort.startsWith(key) }} style={[styles.sort,sort.startsWith(key) && styles.selected]} onPress={() => setSort(sort===`${key}-asc` ? `${key}-desc` : `${key}-asc`)}><Text style={styles.subtitle}>{key==='name' ? 'Name' : 'Created'} {sort.startsWith(key) ? sort.endsWith('asc') ? '↑' : '↓' : ''}</Text></Pressable>)}</View>
    {state.kind==='loading' ? <Feedback title="Loading subjects" message="Preparing your subject list…" loading /> : state.kind==='error' ? <Feedback title="Couldn't load subjects" message="Please try loading your saved subjects again." icon="warning" tone="danger" retry={retry} />
      : <FlatList data={state.items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
        ListHeaderComponent={state.items.length===1 ? <Feedback title="No subjects yet" icon="empty" message="Create a subject to keep related documents together. Documents without a subject stay in Uncategorized." /> : undefined}
        renderItem={({ item }) => <View style={styles.card}><Pressable disabled={!onOpen} accessibilityRole="button" accessibilityLabel={`Open ${item.displayName}, ${item.count} documents`} onPress={() => onOpen?.(item.id)} style={styles.cardMain}><Text style={styles.name}>{item.displayName}</Text><Text style={styles.subtitle}>{item.count} {item.count===1 ? 'document' : 'documents'}</Text></Pressable>{commands && subjectQueries && item.id!=='uncategorized' && <IconButton name="more" label={`Options for ${item.displayName}`} onPress={() => setTarget(item)} />}</View>}
        ListFooterComponent={state.next ? <View style={styles.footer}>{state.moreError && <Text accessibilityRole="alert" style={styles.subtitle}>Couldn't load more subjects.</Text>}<ActionButton label={state.moreError ? 'Try loading more' : 'Load more'} disabled={state.moreBusy} onPress={more} /></View> : undefined} />}
    {commands && <Pressable accessibilityRole="button" accessibilityLabel="Add subject" onPress={() => setCreating(true)} style={styles.add}><Icon name="plus" color={colors.surface} /><Text style={styles.addText}>Add subject</Text></Pressable>}
    {creating && commands && <SubjectEditor commands={commands} onSaved={subject => {setCreating(false);setSavedName(subject.displayName);}} onCancel={() => setCreating(false)} />}
    {target && commands && subjectQueries && <SubjectActions key={target.id} target={target} commands={commands} queries={subjectQueries} onSaved={subject=>setSavedName(subject.displayName)} onClose={() => setTarget(null)} />}
    {savedName!==null&&<SubjectSavedFeedback name={savedName} onClose={()=>setSavedName(null)}/>}
  </Screen>;
}
const styles=StyleSheet.create({ heading:{ paddingHorizontal:8,paddingVertical:4,minHeight:56,flexDirection:'row',alignItems:'center',gap:8 },headingText:{ flex:1 },title:{ ...type.compact,color:colors.text },subtitle:{ ...type.caption,color:colors.secondary },
  sorts:{ flexDirection:'row',paddingHorizontal:16,gap:8,paddingBottom:8 },sort:{ minHeight:48,justifyContent:'center',paddingHorizontal:12,borderWidth:1,borderColor:colors.border,borderRadius:8 },selected:{ backgroundColor:colors.muted,borderColor:colors.primary },
  list:{ padding:16,paddingTop:8,gap:12,paddingBottom:120 },card:{ minHeight:88,paddingLeft:16,paddingRight:8,borderWidth:1,borderColor:colors.border,borderRadius:8,flexDirection:'row',alignItems:'center' },cardMain:{ flex:1,minHeight:86,justifyContent:'center',paddingVertical:16,paddingRight:8 },name:{ ...type.card,color:colors.text },footer:{ paddingVertical:16 },add:{ position:'absolute',right:16,bottom:16,minHeight:56,maxWidth:'90%',padding:16,gap:8,borderRadius:16,flexDirection:'row',alignItems:'center',backgroundColor:colors.primary },addText:{ ...type.card,color:colors.surface,flexShrink:1 } });
