import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { DocumentScope, SubjectSummary } from '../../library';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { IconButton } from '../../../shared/ui/IconButton';
import { colors, type } from '../../../shared/theme/tokens';
import { DocumentOcrStatus } from '../../library/ui';
import { Icon } from '../../../shared/ui/Icon';
import type { SearchHit } from '../domain/SearchDocuments';
import { formatDay } from '../domain/SearchCriteria';
import { DateRangeSheet, FilterChip, SubjectFilterSheet } from './SearchFilters';
import type { SearchModel } from './useSearchModel';

/** Shared by the global tab and the subject-scoped route; each instance owns its own state. */
export function SearchScreen({ model, images, subjects, subjectsError, onOpenResult, heading = 'Search', onBack }: {
  model: SearchModel; images: ReadableImages;
  subjects: { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; items: readonly SubjectSummary[] };
  subjectsError?: boolean; onOpenResult(id: string): void; heading?: string; onBack?(): void;
}) {
  const [subjectSheet, setSubjectSheet] = useState(false);
  const [dateSheet, setDateSheet] = useState(false);
  const { draft, applied, state } = model;
  const scopeLabel = applied.scope.kind === 'subject' ? (model.subjectName ?? (model.subjectError ? 'Subject unavailable' : 'Subject')) : applied.scope.kind === 'uncategorized' ? 'Uncategorized' : 'All subjects';
  const dateLabel = applied.from || applied.to ? `${applied.from ? formatDay(applied.from) : 'Any'} – ${applied.to ? formatDay(applied.to) : 'Any'}` : 'Any date';
  const empty = applied.query.trim()
    ? (applied.from || applied.to || applied.scope.kind !== 'all' ? 'No documents match this keyword and filter.' : 'No documents match this keyword.')
    : (applied.from || applied.to || applied.scope.kind !== 'all' ? 'No documents match this filter.' : 'No documents yet. Saved study material appears here.');

  return <Screen>
    <View style={s.heading}>
      {onBack && <IconButton name="back" label="Back" onPress={onBack} />}
      <Text accessibilityRole="header" style={s.title}>{heading}</Text>
      <View style={s.field}>
        <Icon name="search" size={20}/>
        <TextInput accessibilityLabel="Search documents" value={draft.query} onChangeText={model.setQuery} onSubmitEditing={model.apply}
          placeholder="Search title and text" placeholderTextColor={colors.secondary} maxLength={200} returnKeyType="search" style={s.input} autoCorrect={false} />
        {applied.query.length > 0 && <Pressable accessibilityRole="button" accessibilityLabel="Clear query" onPress={model.clearQuery} hitSlop={8} style={s.clear}><Text style={s.clearText}>×</Text></Pressable>}
      </View>
      <View style={s.chips}>
        <FilterChip icon="folder" label={scopeLabel} active={applied.scope.kind !== 'all'} onPress={() => setSubjectSheet(true)} onClear={model.clearFilters} />
        <FilterChip icon="calendar" label={dateLabel} active={Boolean(applied.from || applied.to)} onPress={() => setDateSheet(true)} onClear={model.clearDates} />
        <FilterChip label={applied.order === 'newest' ? 'Newest first' : 'Oldest first'} active={false}
          onPress={() => model.setOrder(applied.order === 'newest' ? 'oldest' : 'newest')} />
      </View>
    </View>

    {state.kind === 'loading' ? <Feedback title="Searching documents" loading />
      : state.kind === 'error' ? <Feedback icon="warning" tone="danger" title="Couldn't search documents" message="Your saved documents are kept. Try again." retry={model.retry} />
        : <FlatList data={state.items} keyExtractor={(item) => item.id} contentContainerStyle={s.list} maintainVisibleContentPosition={{ minIndexForVisible: 0 }}
          ListHeaderComponent={state.refreshError ? <Text accessibilityRole="alert" style={s.caption}>Couldn't refresh results. Showing the last results.</Text> : undefined}
          ListEmptyComponent={<Feedback title="No results" icon="search" message={empty} />}
          renderItem={({ item }) => <ResultRow item={item} images={images} onOpen={onOpenResult} />}
          ListFooterComponent={state.next ? <View style={s.footer}>
            {state.moreError && <Text accessibilityRole="alert" style={s.caption}>Couldn't load more results.</Text>}
            <ActionButton label={state.moreError ? 'Try loading more' : 'Load more'} disabled={state.moreBusy} onPress={model.more} />
          </View> : undefined} />}

    {subjectSheet && <SubjectFilterSheet visible scope={applied.scope} subjects={subjects}
      onCancel={() => { model.cancelFilters(); setSubjectSheet(false); }}
      onApply={(scope: DocumentScope) => { model.applyScope(scope); setSubjectSheet(false); }} />}
    {dateSheet && <DateRangeSheet visible criteria={applied} today={{ year: new Date().getFullYear(), month: new Date().getMonth(), day: new Date().getDate() }}
      onCancel={() => { model.cancelFilters(); setDateSheet(false); }}
      onApply={(from, to) => { model.applyDates(from, to); setDateSheet(false); }} />}
    {subjectsError && <Text accessibilityRole="alert" style={s.caption}>Couldn't load subjects for filtering.</Text>}
  </Screen>;
}

function ResultRow({ item, images, onOpen }: { item: SearchHit; images: ReadableImages; onOpen(id: string): void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={`Open ${item.title}`} onPress={() => onOpen(item.id)} style={s.row}>
    <PrivateImage image={item.image} reader={images} style={s.thumbnail} />
    <View style={s.rowBody}>
      <Text numberOfLines={2} style={s.name}>{item.title}</Text>
      <Text style={s.caption}>{item.subjectName ?? 'Uncategorized'}</Text>
      <DocumentOcrStatus state={item.ocrState}/>
      {item.snippet && <Text numberOfLines={2} style={s.snippet}>
        {item.snippet.truncatedStart ? '…' : ''}{item.snippet.before}
        <Text style={s.highlight}>{item.snippet.match}</Text>
        {item.snippet.after}{item.snippet.truncatedEnd ? '…' : ''}
      </Text>}
    </View>
  </Pressable>;
}

const s = StyleSheet.create({
  heading: { paddingHorizontal: 16, paddingTop: 16, gap: 12, flexDirection: 'column' },
  title: { ...type.title, color: colors.text },
  field: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 8, paddingLeft: 12 },
  input: { ...type.body, color: colors.text, flex: 1, minHeight: 48 },
  clear: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  clearText: { ...type.title, color: colors.secondary },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  list: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.border, alignItems: 'center' },
  rowBody: { flex: 1, gap: 2 },
  thumbnail: { width: 56, height: 56, borderRadius: 8 },
  name: { ...type.card, color: colors.text },
  caption: { ...type.caption, color: colors.secondary },
  snippet: { ...type.caption, color: colors.text },
  highlight: { ...type.label, color: colors.primary },
  footer: { paddingVertical: 16, gap: 8 },
});
