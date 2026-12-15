import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AppState } from 'react-native';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { SearchScreen, SearchRoute, useSearchModel } from '../../src/features/search/ui';
import type { SearchDocuments, SearchHit } from '../../src/features/search/domain/SearchDocuments';
import type { DocumentScope, LibraryError, Subject, SubjectSummary } from '../../src/features/library';
import { err, ok, type Result } from '../../src/core/contracts/result';
import { FakeTelemetry } from '../../test-support/monitoring/FakeTelemetry';
import { deferred } from '../../test-support/testing/deferred';

const metrics = { frame: { x: 0, y: 0, width: 400, height: 800 }, insets: { top: 24, bottom: 24, left: 0, right: 0 } };
const subject = '60000000-0000-4000-8000-000000000001';
const image = { kind: 'stored' as const, key: 'private-key', width: 32, height: 24, mimeType: 'image/png' as const };
const images = { lease: jest.fn(async () => ok({ uri: 'file:///private/key.png', release: jest.fn() })) };
const subjectQueries = { get: jest.fn(async (id: string): Promise<Result<Subject, LibraryError>> => id === subject
  ? ok({ id: subject, displayName: 'Vật lý', normalizedName: 'vat ly', code: null, color: null, description: null, createdAt: 1, updatedAt: 1, revision: 1, count: 2 })
  : err({ code: 'NotFound' })) };

function hit(id: string, overrides: Partial<SearchHit> = {}): SearchHit {
  return { id, title: `Document ${id}`, subjectId: null, subjectName: null, image, imageBytes: 128, imageRevision: 1, source: 'gallery',
    capturedAt: null, createdAt: 1000, updatedAt: 1000, revision: 1, ocrState: 'completed', ocrText: 'Điện tử công suất', snippet: null, ...overrides };
}

function harness(options: { hits?: readonly SearchHit[]; execute?: jest.Mock; subjects?: readonly SubjectSummary[]; subscribe?: (listener: () => void) => () => void } = {}) {
  const execute = options.execute ?? jest.fn(async () => ok({ items: options.hits ?? [], next: null }));
  const search = { execute } as unknown as SearchDocuments;
  const subjects = { kind: 'ready' as const, items: options.subjects ?? [{ id: subject, displayName: 'Vật lý', count: 2, revision: 1 }] };
  const telemetry = new FakeTelemetry();
  let monotonic = 0;
  // Stable identities: the model re-runs when its injected dependencies change identity.
  const clock = { nowMs: () => (monotonic += 5) };
  const subscribe = options.subscribe ?? (() => () => undefined);
  const open = jest.fn();
  function Screen({ initialScope }: { initialScope?: DocumentScope }) {
    const model = useSearchModel({ search, subjectQueries, subscribe, telemetry, monotonic: clock,
      ...(initialScope ? { initialScope } : {}) });
    return <SearchScreen model={model} images={images} subjects={subjects} onOpenResult={open} />;
  }
  const element = (initialScope?: DocumentScope) => <SafeAreaProvider initialMetrics={metrics}><Screen initialScope={initialScope} /></SafeAreaProvider>;
  const view = (initialScope?: DocumentScope) => render(element(initialScope));
  return { execute, telemetry, open, view, element };
}

test('a saved document with pending OCR is listed by title and opens Preview', async () => {
  const pending = hit('pending', { ocrState: 'pending', ocrText: null, snippet: null });
  const failed = hit('failed', { ocrState: 'failed', ocrText: null });
  const s = harness({ hits: [pending, failed] });
  await s.view();
  expect(await screen.findByText('Document pending')).toBeVisible();
  // A document without text is still listed; only its OCR wording changes.
  expect(screen.getByText('Uncategorized · OCR unavailable')).toBeVisible();
  expect(screen.getByText('Uncategorized · OCR failed')).toBeVisible();
  expect(screen.queryByText('Điện tử công suất')).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Open Document pending' }));
  expect(s.open).toHaveBeenCalledWith('pending');
});

test('the draft query only runs on submit, and a slow older response cannot replace a newer one', async () => {
  const slow = deferred<Result<{ items: readonly SearchHit[]; next: null }, LibraryError>>();
  const execute = jest.fn()
    .mockResolvedValueOnce(ok({ items: [hit('initial')], next: null }))
    .mockReturnValueOnce(slow.promise)
    .mockResolvedValueOnce(ok({ items: [hit('newer')], next: null }));
  const s = harness({ execute });
  await s.view();
  await screen.findByText('Document initial');
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'dien');
  expect(execute).toHaveBeenCalledTimes(1); // typing alone never queries
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'dien tu');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  expect(await screen.findByText('Document newer')).toBeVisible();
  await act(async () => { slow.resolve(ok({ items: [hit('stale')], next: null })); });
  expect(screen.queryByText('Document stale')).toBeNull();
  expect(screen.getByText('Document newer')).toBeVisible();
});

test('a subject scope is applied explicitly and cancelled drafts are discarded', async () => {
  const s = harness({ hits: [hit('a', { subjectId: subject, subjectName: 'Vật lý' })] });
  await s.view();
  await screen.findByText('Document a');
  await fireEvent.press(screen.getByRole('button', { name: 'All subjects' }));
  await fireEvent.press(await screen.findByRole('radio', { name: 'Vật lý' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Cancel' }));
  expect(s.execute).toHaveBeenLastCalledWith(expect.objectContaining({ scope: { kind: 'all' } }), expect.anything());
  await fireEvent.press(screen.getByRole('button', { name: 'All subjects' }));
  await fireEvent.press(await screen.findByRole('radio', { name: 'Vật lý' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Apply' }));
  expect(s.execute).toHaveBeenLastCalledWith(expect.objectContaining({ scope: { kind: 'subject', id: subject } }), expect.anything());
  expect(await screen.findByRole('button', { name: 'Vật lý' })).toBeVisible();
});

test('a scoped search that cannot resolve its subject keeps the scope with honest wording', async () => {
  const s = harness();
  await s.view({ kind: 'subject', id: '60000000-0000-4000-8000-000000000009' });
  expect(await screen.findByText('Subject unavailable')).toBeVisible();
});

test('an initial empty query browses without emitting search telemetry', async () => {
  const s = harness({ hits: [hit('a')] });
  await s.view();
  await screen.findByText('Document a');
  expect(s.telemetry.events).toEqual([]);
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'dien');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  expect(s.telemetry.events.map((event) => event.name)).toEqual(['search.performed']);
  // Its attributes stay bounded: no query text, dates, subject or snippet.
  expect(s.telemetry.events[0].attributes).toEqual({ duration_ms: expect.any(Number), result_count: 1, scope: 'global' });
  expect(JSON.stringify(s.telemetry.events[0])).not.toContain('dien');
});

test('a zero-result initial query still counts as one performed search', async () => {
  const s = harness({ hits: [] });
  await s.view();
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'khong co gi');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  await screen.findByText('No results');
  expect(s.telemetry.events.map((event) => event.name)).toEqual(['search.performed']);
  expect(s.telemetry.events[0].attributes).toEqual({ duration_ms: expect.any(Number), result_count: 0, scope: 'global' });
});

test('pagination, change-feed refresh and foreground resume never emit search telemetry', async () => {
  let notify = () => undefined as void;
  const lifecycle: ((state: string) => void)[] = [];
  // AppState is already a Jest mock here, so restore the original mock manually
  // instead of mockRestore(), which would leave the property undefined.
  const original = AppState.addEventListener;
  (AppState as { addEventListener: unknown }).addEventListener = (_: string, handler: (state: string) => void) => {
    lifecycle.push(handler);
    return { remove: () => { const index = lifecycle.indexOf(handler); if (index >= 0) lifecycle.splice(index, 1); } };
  };
  try {
    const execute = jest.fn(async () => ok({ items: [hit('a')], next: { date: 1000, id: 'a' } }));
    const search = { execute } as unknown as SearchDocuments;
    const telemetry = new FakeTelemetry();
    let monotonic = 0;
    const clock = { nowMs: () => (monotonic += 5) };
    const subscribe = (listener: () => void) => { notify = listener; return () => undefined; };
    function Screen() {
      const model = useSearchModel({ search, subjectQueries, subscribe, telemetry, monotonic: clock });
      return <SearchScreen model={model} images={images} subjects={{ kind: 'ready', items: [] }} onOpenResult={() => undefined} />;
    }
    await render(<SafeAreaProvider initialMetrics={metrics}><Screen /></SafeAreaProvider>);
    await fireEvent.changeText(screen.getByLabelText('Search documents'), 'dien');
    await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
    await screen.findByRole('button', { name: 'Load more' });
    expect(telemetry.events).toHaveLength(1);
    const calls = execute.mock.calls.length;
    await fireEvent.press(screen.getByRole('button', { name: 'Load more' }));
    await act(async () => { notify(); });
    await act(async () => { lifecycle.forEach((handler) => handler('active')); });
    expect(execute.mock.calls.length).toBeGreaterThan(calls);
    expect(telemetry.events).toHaveLength(1);
  } finally { (AppState as { addEventListener: unknown }).addEventListener = original; }
});

test('a failed second refresh page preserves the last results and pagination', async () => {
  const firstCursor = { date: 1000, id: 'first' };
  const secondCursor = { date: 1000, id: 'second' };
  const execute = jest.fn()
    .mockResolvedValueOnce(ok({ items: [hit('first')], next: firstCursor }))
    .mockResolvedValueOnce(ok({ items: [hit('second')], next: secondCursor }))
    .mockResolvedValueOnce(ok({ items: [hit('refreshed')], next: firstCursor }))
    .mockResolvedValueOnce(err({ code: 'DatabaseUnavailable' }))
    .mockResolvedValueOnce(ok({ items: [hit('third')], next: null }));
  let notify: () => void = () => undefined;
  const s = harness({ execute, subscribe: (listener) => {
    notify = listener;
    return () => undefined;
  } });
  await s.view();
  await fireEvent.press(await screen.findByRole('button', { name: 'Load more' }));
  await screen.findByText('Document second');

  await act(async () => { notify(); });
  expect(await screen.findByText("Couldn't refresh results. Showing the last results.")).toBeVisible();
  expect(screen.getByText('Document first')).toBeVisible();
  expect(screen.getByText('Document second')).toBeVisible();
  expect(screen.queryByText('Document refreshed')).toBeNull();

  await fireEvent.press(screen.getByRole('button', { name: 'Load more' }));
  expect(await screen.findByText('Document third')).toBeVisible();
  expect(execute.mock.lastCall?.[1].after).toEqual(secondCursor);
});

test('an errored, superseded or cancelled query emits nothing', async () => {
  const slow = deferred<Result<{ items: readonly SearchHit[]; next: null }, LibraryError>>();
  const execute = jest.fn()
    .mockResolvedValueOnce(ok({ items: [], next: null }))
    .mockResolvedValueOnce(err({ code: 'DatabaseUnavailable' }))
    .mockReturnValueOnce(slow.promise)
    .mockResolvedValueOnce(ok({ items: [hit('winner')], next: null }));
  const s = harness({ execute });
  await s.view();
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'loi');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  // A failed refresh keeps the last list and reports a nonblocking error.
  await screen.findByText("Couldn't refresh results. Showing the last results.");
  expect(s.telemetry.events).toEqual([]);
  // A superseded response is discarded: only the newest accepted intent counts.
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'cham');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'nhanh');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  await screen.findByText('Document winner');
  await act(async () => { slow.resolve(ok({ items: [hit('stale')], next: null })); });
  expect(screen.queryByText('Document stale')).toBeNull();
  expect(s.telemetry.events).toHaveLength(1);
  expect(s.telemetry.events[0].attributes).toEqual({ duration_ms: expect.any(Number), result_count: 1, scope: 'global' });
});

test('a failed search is retryable and hides the raw error', async () => {
  const execute = jest.fn()
    .mockResolvedValueOnce(err({ code: 'DatabaseUnavailable' }))
    .mockResolvedValueOnce(ok({ items: [hit('a')], next: null }));
  const s = harness({ execute });
  await s.view();
  expect(await screen.findByText("Couldn't search documents")).toBeVisible();
  expect(screen.queryByText(/DatabaseUnavailable/)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Document a')).toBeVisible();
});

test('opening Preview and returning keeps the applied query, scope and loaded pages', async () => {
  const s = harness({ execute: jest.fn(async () => ok({ items: [hit('a')], next: { date: 1000, id: 'a' } })) });
  const view = await s.view({ kind: 'subject', id: subject });
  await screen.findByText('Document a');
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'dien tu');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  await screen.findByRole('button', { name: 'Load more' });
  await fireEvent.press(screen.getByRole('button', { name: 'Load more' }));
  const callsBefore = s.execute.mock.calls.length;
  await fireEvent.press(screen.getByRole('button', { name: 'Open Document a' }));
  // Returning from Preview re-renders the same mounted screen: nothing is re-queried or reset.
  await view.rerender(s.element({ kind: 'subject', id: subject }));
  expect(screen.getByLabelText('Search documents')).toHaveDisplayValue('dien tu');
  expect(screen.getByRole('button', { name: 'Vật lý' })).toBeVisible();
  expect(s.execute.mock.calls.length).toBe(callsBefore);
  expect(screen.getAllByText('Document a').length).toBeGreaterThan(0);
});

test('the subject route searches inside that subject and clearing the query keeps the scope', async () => {
  // F3.2/FLOW-05: S07 "Search in this subject" opens S08 already scoped to the subject.
  const execute = jest.fn(async () => ok({ items: [hit('a', { subjectId: subject, subjectName: 'Vật lý' })], next: null }));
  const search = { execute } as unknown as SearchDocuments;
  const queries = { subjects: jest.fn(async () => ok({ items: [{ id: subject, displayName: 'Vật lý', count: 2, revision: 1 }], next: null })) };
  const telemetry = new FakeTelemetry();
  const back = jest.fn();
  let monotonic = 0;
  const clock = { nowMs: () => (monotonic += 5) };
  await render(<SafeAreaProvider initialMetrics={metrics}><SearchRoute search={search} subjectQueries={subjectQueries}
    subscribe={() => () => undefined} telemetry={telemetry} monotonic={clock} images={images}
    queries={queries as never} initialScope={{ kind: 'subject', id: subject }} heading="Search in subject" onBack={back} onOpenResult={() => undefined} /></SafeAreaProvider>);
  expect(await screen.findByText('Search in subject')).toBeVisible();
  expect(execute).toHaveBeenCalledWith(expect.objectContaining({ scope: { kind: 'subject', id: subject } }), expect.anything());
  // The scope shows in the filter row, not as a duplicated header chip.
  expect(await screen.findByRole('button', { name: 'Vật lý' })).toBeVisible();
  await fireEvent.changeText(screen.getByLabelText('Search documents'), 'dien');
  await fireEvent(screen.getByLabelText('Search documents'), 'submitEditing');
  await fireEvent.press(screen.getByRole('button', { name: 'Clear query' }));
  expect(execute).toHaveBeenLastCalledWith(expect.objectContaining({ query: '', scope: { kind: 'subject', id: subject } }), expect.anything());
  await fireEvent.press(screen.getByRole('button', { name: 'Back' }));
  expect(back).toHaveBeenCalled();
});
