import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { LibraryQueries, SubjectCursor, SubjectSummary } from '../domain/documents';
import { useLibraryPage } from './useLibraryPage';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import { ok } from '../../../core/contracts/result';
import { IconButton } from '../../../shared/ui/IconButton';

export function SubjectsScreen({ queries,subscribe,onBack }: { queries:LibraryQueries; subscribe:(listener:() => void) => () => void; onBack?:() => void }) {
  const load=useCallback(async (after:SubjectCursor | null) => {
    const result=await queries.subjects({ limit:30,after:after ?? undefined });
    if (!result.ok || after) return result;
    const count=await queries.uncategorizedCount(); if (!count.ok) return count;
    const uncategorized:SubjectSummary={ id:'uncategorized',displayName:'Uncategorized',count:count.value,revision:0 };
    return ok({ items:[uncategorized,...result.value.items],next:result.value.next });
  },[queries]);
  const { state,retry,more }=useLibraryPage(load,subscribe);
  return <Screen><View style={styles.heading}>{onBack && <IconButton name="back" label="Back to Library" onPress={onBack} />}<View style={styles.headingText}><Text accessibilityRole="header" style={styles.title}>Subjects</Text><Text style={styles.subtitle}>Keep your study material organized</Text></View></View>
    {state.kind==='loading' ? <Feedback title="Loading subjects" loading /> : state.kind==='error' ? <Feedback title="Couldn't load subjects" retry={retry} />
      : <FlatList data={state.items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
        ListHeaderComponent={state.items.length===1 ? <Feedback title="No subjects yet" message="Documents without a subject stay in Uncategorized." /> : undefined}
        renderItem={({ item }) => <View style={styles.card}><Text style={styles.name}>{item.displayName}</Text><Text style={styles.subtitle}>{item.count} {item.count===1 ? 'document' : 'documents'}</Text></View>}
        ListFooterComponent={state.next ? <View style={styles.footer}>{state.moreError && <Text accessibilityRole="alert" style={styles.subtitle}>Couldn't load more subjects.</Text>}<ActionButton label={state.moreError ? 'Try loading more' : 'Load more'} disabled={state.moreBusy} onPress={more} /></View> : undefined} />}
  </Screen>;
}
const styles=StyleSheet.create({ heading:{ paddingHorizontal:8,paddingVertical:4,minHeight:56,flexDirection:'row',alignItems:'center',gap:8 },headingText:{ flex:1 },title:{ ...type.compact,color:colors.text },subtitle:{ ...type.caption,color:colors.secondary },
  list:{ padding:16,paddingTop:8,gap:12 },card:{ minHeight:88,padding:16,borderWidth:1,borderColor:colors.border,borderRadius:8,justifyContent:'center' },name:{ ...type.card,color:colors.text },footer:{ paddingVertical:16 } });
