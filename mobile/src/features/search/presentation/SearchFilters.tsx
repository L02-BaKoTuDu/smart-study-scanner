import { useMemo, useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { DocumentScope, SubjectSummary } from '../../library';
import { colors, type } from '../../../shared/theme/tokens';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { IconButton } from '../../../shared/ui/IconButton';
import type { CalendarDay, SearchCriteria } from '../domain/SearchCriteria';
import { dayStart, formatDay, nextDayStart, sameDay } from '../domain/SearchCriteria';

export function FilterChip({ label, active, onPress, onClear }: { label: string; active: boolean; onPress: () => void; onClear?: () => void }) {
  return <View style={[s.chip, active && s.chipActive]}>
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={s.chipBody}>
      <Text numberOfLines={1} style={[s.chipText, active && s.chipTextActive]}>{label}</Text>
    </Pressable>
    {active && onClear && <Pressable accessibilityRole="button" accessibilityLabel={`Clear ${label}`} onPress={onClear} hitSlop={8} style={s.chipClear}>
      <Text style={s.chipClearText}>×</Text>
    </Pressable>}
  </View>;
}

/** Explicit scope choice; selecting never happens implicitly from an emptied query. */
export function SubjectFilterSheet({ visible, scope, subjects, onApply, onCancel }: {
  visible: boolean; scope: DocumentScope;
  subjects: { kind: 'loading' } | { kind: 'error' } | { kind: 'ready'; items: readonly SubjectSummary[] };
  onApply(scope: DocumentScope): void; onCancel(): void;
}) {
  const [selected, setSelected] = useState<DocumentScope>(scope);
  const [openedFor, setOpenedFor] = useState(scope);
  // Re-seed the draft from the applied scope each time the sheet opens.
  if (visible && openedFor !== scope) { setOpenedFor(scope); setSelected(scope); }
  const options = useMemo(() => [
    { key: 'all', label: 'All subjects', scope: { kind: 'all' } as DocumentScope },
    { key: 'uncategorized', label: 'Uncategorized', scope: { kind: 'uncategorized' } as DocumentScope },
  ], []);
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
    <View style={s.backdrop}><View style={s.sheet}>
      <View style={s.sheetHeading}><Text accessibilityRole="header" style={s.sheetTitle}>Filter by subject</Text><IconButton name="back" label="Close subject filter" onPress={onCancel} /></View>
      <ScrollView contentContainerStyle={s.sheetBody}>
        {options.map((option) => <Pressable key={option.key} accessibilityRole="radio" accessibilityState={{ checked: selected.kind === option.scope.kind }}
          accessibilityLabel={option.label} onPress={() => setSelected(option.scope)} style={s.option}>
          <Text style={s.optionText}>{option.label}</Text>{selected.kind === option.scope.kind && <Text style={s.check}>✓</Text>}
        </Pressable>)}
        {subjects.kind === 'loading' ? <Feedback title="Loading subjects" loading />
          : subjects.kind === 'error' ? <Feedback title="Couldn't load subjects" />
            : subjects.items.length === 0 ? <Text style={s.caption}>No subjects yet.</Text>
              : subjects.items.map((subject) => <Pressable key={subject.id} accessibilityRole="radio" accessibilityState={{ checked: selected.kind === 'subject' && selected.id === subject.id }}
                accessibilityLabel={subject.displayName} onPress={() => setSelected({ kind: 'subject', id: subject.id })} style={s.option}>
                <Text numberOfLines={1} style={s.optionText}>{subject.displayName}</Text>
                {selected.kind === 'subject' && selected.id === subject.id && <Text style={s.check}>✓</Text>}
              </Pressable>)}
      </ScrollView>
      <View style={s.sheetFooter}><ActionButton label="Cancel" onPress={onCancel} /><ActionButton label="Apply" onPress={() => onApply(selected)} /></View>
    </View></View>
  </Modal>;
}

/** Bounded month calendar with explicit From/To days; both bounds are optional. */
export function DateRangeSheet({ visible, criteria, today, onApply, onCancel }: {
  visible: boolean; criteria: Pick<SearchCriteria, 'from' | 'to'>; today: CalendarDay;
  onApply(from: CalendarDay | null, to: CalendarDay | null): void; onCancel(): void;
}) {
  const [month, setMonth] = useState({ year: criteria.from?.year ?? today.year, month: criteria.from?.month ?? today.month });
  const [from, setFrom] = useState<CalendarDay | null>(criteria.from);
  const [to, setTo] = useState<CalendarDay | null>(criteria.to);
  const [openedFor, setOpenedFor] = useState(criteria);
  if (visible && openedFor !== criteria) { setOpenedFor(criteria); setFrom(criteria.from); setTo(criteria.to); setMonth({ year: criteria.from?.year ?? today.year, month: criteria.from?.month ?? today.month }); }
  const first = new Date(month.year, month.month, 1);
  const days = new Date(month.year, month.month + 1, 0).getDate();
  const leading = first.getDay();
  const shift = (delta: number) => { const next = new Date(month.year, month.month + delta, 1); setMonth({ year: next.getFullYear(), month: next.getMonth() }); };
  const pick = (day: number) => {
    const value = Object.freeze({ year: month.year, month: month.month, day });
    // Choosing a start after the current end (or the first tap) restarts the range.
    if (!from || (to && value > to) || (!to && value < from)) { setFrom(value); setTo(null); return; }
    if (from && !to && value >= from) { setTo(value); return; }
    setFrom(value); setTo(null);
  };
  const selected = (day: number) => {
    const value = { year: month.year, month: month.month, day };
    const time = dayStart(value);
    if (from && sameDay(value, from)) return 'start';
    if (to && sameDay(value, to)) return 'end';
    if (from && to && time > dayStart(from) && time < dayStart(to)) return 'between';
    return null;
  };
  return <Modal visible={visible} transparent animationType="slide" onRequestClose={onCancel}>
    <View style={s.backdrop}><View style={s.sheet}>
      <View style={s.sheetHeading}><Text accessibilityRole="header" style={s.sheetTitle}>Date range</Text><IconButton name="back" label="Close date range" onPress={onCancel} /></View>
      <View style={s.monthRow}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous month" onPress={() => shift(-1)} style={s.monthButton}><Text style={s.monthButtonText}>‹</Text></Pressable>
        <Text style={s.monthLabel}>{first.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Next month" onPress={() => shift(1)} style={s.monthButton}><Text style={s.monthButtonText}>›</Text></Pressable>
      </View>
      <View style={s.grid}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((label, index) => <Text key={`${label}-${index}`} style={[s.cell, s.weekday]}>{label}</Text>)}
        {Array.from({ length: leading }, (_, index) => <View key={`blank-${index}`} style={s.cell} />)}
        {Array.from({ length: days }, (_, index) => {
          const day = index + 1, mark = selected(day);
          return <Pressable key={day} accessibilityRole="button" accessibilityLabel={formatDay({ year: month.year, month: month.month, day })}
            accessibilityState={{ selected: mark !== null }} onPress={() => pick(day)} style={[s.cell, s.day, mark && s.daySelected, mark === 'between' && s.dayBetween]}>
            <Text style={[s.dayText, mark && s.dayTextSelected]}>{day}</Text>
          </Pressable>;
        })}
      </View>
      <Text style={s.caption}>{from ? `From ${formatDay(from)}` : 'From any'} · {to ? `To ${formatDay(to)}` : 'To any'}</Text>
      <View style={s.sheetFooter}><ActionButton label="Cancel" onPress={onCancel} /><ActionButton label="Clear dates" onPress={() => { setFrom(null); setTo(null); }} /><ActionButton label="Apply" onPress={() => onApply(from, to)} /></View>
    </View></View>
  </Modal>;
}

/** Month grid sanity helpers shared with tests: no fixed 24-hour assumption. */
export const dayLength = (day: CalendarDay) => nextDayStart(day) - dayStart(day);

const s = StyleSheet.create({
  chip: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 16, overflow: 'hidden' },
  chipActive: { borderColor: colors.primary, backgroundColor: colors.muted },
  chipBody: { paddingHorizontal: 12, paddingVertical: 8, maxWidth: 180 },
  chipText: { ...type.label, color: colors.text },
  chipTextActive: { color: colors.primary },
  chipClear: { paddingHorizontal: 8, paddingVertical: 8 },
  chipClearText: { ...type.card, color: colors.primary },
  backdrop: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.35)' },
  sheet: { maxHeight: '85%', backgroundColor: colors.surface, borderTopLeftRadius: 16, borderTopRightRadius: 16, paddingBottom: 16 },
  sheetHeading: { flexDirection: 'row', alignItems: 'center', padding: 8, gap: 8 },
  sheetTitle: { ...type.compact, color: colors.text, flex: 1 },
  sheetBody: { paddingHorizontal: 16, paddingBottom: 8 },
  sheetFooter: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end', paddingHorizontal: 16, paddingTop: 8 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: colors.border },
  optionText: { ...type.body, color: colors.text, flex: 1 },
  check: { ...type.card, color: colors.primary },
  caption: { ...type.caption, color: colors.secondary, paddingHorizontal: 16 },
  monthRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 8 },
  monthLabel: { ...type.card, color: colors.text },
  monthButton: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  monthButtonText: { ...type.title, color: colors.primary },
  grid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 8 },
  cell: { width: `${100 / 7}%`, aspectRatio: 1, alignItems: 'center', justifyContent: 'center' },
  weekday: { ...type.label, color: colors.secondary, aspectRatio: undefined, height: 28 },
  day: { borderRadius: 8 },
  daySelected: { backgroundColor: colors.primary },
  dayBetween: { backgroundColor: colors.muted },
  dayText: { ...type.body, color: colors.text },
  dayTextSelected: { color: colors.surface },
});
