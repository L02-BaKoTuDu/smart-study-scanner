import { useCallback } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import type { DocumentCursor, LibraryQueries } from '../domain/documents';
import { useLibraryPage } from './useLibraryPage';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';

export function LibraryScreen({ queries,subscribe }: { queries:LibraryQueries; subscribe:(listener:() => void) => () => void }) {
  const load=useCallback((after:DocumentCursor | null) => queries.list({ scope:{ kind:'all' },limit:30,after:after ?? undefined }),[queries]);
  const { state,retry,more }=useLibraryPage(load,subscribe);
  return <Screen><View style={styles.heading}><Text accessibilityRole="header" style={styles.title}>Library</Text><Text style={styles.subtitle}>Photos on this device</Text></View>
    {state.kind==='loading' ? <Feedback title="Loading documents" loading /> : state.kind==='error' ? <Feedback title="Couldn't load documents" retry={retry} />
      : <FlatList data={state.items} keyExtractor={(item) => item.id} contentContainerStyle={styles.list}
        ListEmptyComponent={<Feedback title="No documents yet" message="Your saved study material will appear here." />}
        renderItem={({ item }) => <View style={styles.row}><Text style={styles.card}>{item.title}</Text><Text style={styles.subtitle}>{new Date(item.capturedAt ?? item.createdAt).toLocaleDateString()} · {item.subjectName ?? 'Uncategorized'}</Text></View>}
        ListFooterComponent={state.next ? <View style={styles.footer}>{state.moreError && <Text accessibilityRole="alert" style={styles.subtitle}>Couldn't load more documents.</Text>}<ActionButton label={state.moreError ? 'Try loading more' : 'Load more'} onPress={more} disabled={state.moreBusy} /></View> : undefined} />}
  </Screen>;
}
const styles=StyleSheet.create({ heading:{ padding:16,gap:4 },title:{ ...type.title,color:colors.text },subtitle:{ ...type.caption,color:colors.secondary },
  list:{ padding:16,paddingTop:0,gap:12 },row:{ padding:16,borderWidth:1,borderColor:colors.border,borderRadius:8,gap:4 },card:{ ...type.card,color:colors.text },footer:{ paddingVertical:16 } });
