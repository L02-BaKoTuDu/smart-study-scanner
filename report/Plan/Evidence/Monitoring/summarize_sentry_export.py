"""Project a locally exported Sentry JSONL into shareable technical evidence.

Raw exports remain private. This script never queries Sentry or changes the app.
Run from any directory: python summarize_sentry_export.py --input RAW.jsonl
Writers can use the committed CSV/JSON without access to the raw export.
"""
from pathlib import Path
from collections import Counter
from datetime import datetime, timezone
from decimal import Decimal
import argparse
import csv
import hashlib
import json
import math
import statistics

HERE = Path(__file__).resolve().parent
EVENTS = {
    'document.saved', 'document.save_failed', 'ocr.started', 'ocr.completed',
    'ocr.failed', 'ocr.retried', 'search.performed', 'catalog.import_completed',
    'catalog.import_failed',
}
RELEASES = {
    'com.smartscannermonitoringaudit@1.0.0+1': 'audit1',
    'com.smartstudyscanner.mobile@1.0.0-m7.7+7': 'audit7',
    'com.smartstudyscanner.mobile@1.0.0-m7.8+8': 'audit8',
    'com.smartstudyscanner.mobile@1.0.0+9': 'v9',
    'com.smartstudyscanner.mobile@1.0.0+11': 'v11',
    'com.smartstudyscanner.mobile@1.0.0+12': 'v12',
}
ENUMS = {
    'environment': {'monitoring-verification', 'evaluation'},
    'severity': {'info', 'warn', 'error'},
    'source': {'camera', 'gallery'},
    'engine': {'mlkit_latin', 'placeholder'},
    'outcome': {'recognized', 'no_text'},
    'scope': {'global', 'subject'},
    'error_code': {'storage_full', 'storage_unavailable', 'database_unavailable',
                   'image_unreadable', 'write_conflict', 'unexpected',
                   'engine_unavailable', 'unsupported_image', 'recognition_failed'},
}
NUMBERS = {'duration_ms': 3600000, 'result_count': 1000000, 'imported_count': 1000000}
FIELDS = ['timestamp_utc', 'release', 'environment', 'message', 'severity',
          'source', 'engine', 'outcome', 'error_code', 'duration_ms',
          'result_count', 'scope', 'imported_count']


def digest(data):
    return hashlib.sha256(data).hexdigest()


def utc(row):
    ns = int(Decimal(str(row['timestamp_precise'])))
    seconds, remainder = divmod(ns, 1000000000)
    return datetime.fromtimestamp(seconds, timezone.utc).replace(
        microsecond=remainder // 1000).isoformat(timespec='milliseconds')


def write_csv(name, fields, rows):
    with (HERE / name).open('w', encoding='utf-8', newline='') as handle:
        writer = csv.DictWriter(handle, fieldnames=fields, lineterminator='\n')
        writer.writeheader()
        writer.writerows(rows)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--input', required=True, type=Path)
    args = parser.parse_args()
    # Avoid accidentally committing the raw export under report/.
    if args.input.resolve().is_relative_to(HERE.parents[2]):
        raise ValueError('Keep the raw export outside report/Plan')
    raw = args.input.read_bytes()
    source = [json.loads(line, parse_float=Decimal)
              for line in raw.decode('utf-8-sig').splitlines() if line.strip()]
    if len(source) != 223:
        raise ValueError('This evidence snapshot must reconcile to the observed 223-row export')
    clean = []
    for row in source:
        if row.get('message') not in EVENTS or row.get('release') not in RELEASES:
            raise ValueError('Unreviewed event/release; manually review before exporting')
        result = {'timestamp_utc': utc(row), 'release': row['release'], 'message': row['message']}
        for name, values in ENUMS.items():
            value = row.get(name)
            if value is not None:
                if value not in values:
                    raise ValueError('Unreviewed enum field: ' + name)
                result[name] = value
        for name, maximum in NUMBERS.items():
            value = row.get(name)
            if value is not None:
                value = float(value)
                if not math.isfinite(value) or not 0 <= value <= maximum:
                    raise ValueError('Invalid numeric field: ' + name)
                if name != 'duration_ms' and not value.is_integer():
                    raise ValueError('Non-integer count')
                result[name] = value if name == 'duration_ms' else int(value)
        clean.append(result)
    clean.sort(key=lambda row: (row['timestamp_utc'], row['release'], row['message']))
    write_csv('received-events.sanitized.csv', FIELDS, clean)
    event_order = sorted(EVENTS)
    release_rows = []
    latency = []
    for release, label in RELEASES.items():
        subset = [row for row in clean if row['release'] == release]
        events = Counter(row['message'] for row in subset)
        release_rows.append({'label': label, 'release': release, 'received_logs': len(subset),
                             **{name: events[name] for name in event_order}})
        for event in ['ocr.completed', 'ocr.failed', 'search.performed']:
            values = sorted(row['duration_ms'] for row in subset
                            if row['message'] == event and 'duration_ms' in row)
            if values:
                latency.append({'label': label, 'event': event, 'n': len(values),
                                'min_ms': min(values), 'median_ms': statistics.median(values),
                                'p95_nearest_rank_ms': values[math.ceil(.95 * len(values)) - 1],
                                'max_ms': max(values)})
    write_csv('counts-by-release.csv', ['label', 'release', 'received_logs'] + event_order, release_rows)
    write_csv('recorded-durations.csv', ['label', 'event', 'n', 'min_ms', 'median_ms',
                                       'p95_nearest_rank_ms', 'max_ms'], latency)
    summary = {
        'scope': 'Sentry received-log snapshot; mixed QA/pilot/unattributed traffic, not a user study',
        'dashboard_rows_at_export': 223,
        'exported_rows': len(source),
        'project_slug': 'smart-study-scanner',
        'project_id': '4512627430522880',
        'ui_time_filter': '7D',
        'oldest_event_utc': clean[0]['timestamp_utc'],
        'newest_event_utc': clean[-1]['timestamp_utc'],
        'by_environment': dict(Counter(row.get('environment', 'missing') for row in clean)),
        'by_event': {name: sum(row['message'] == name for row in clean) for name in event_order},
        'by_release': release_rows,
        'completed_outcomes': dict(Counter(row.get('outcome') for row in clean if row['message'] == 'ocr.completed')),
        'known_separate_audit_logs': sum(row['received_logs'] for row in release_rows if row['label'].startswith('audit')),
        'recorded_durations': latency,
        'p95_method': 'nearest rank: sorted values[ceil(0.95*n)-1]; small samples, descriptive only',
        'unique_users': None,
        'delivery_rate': None,
        'ocr_accuracy': None,
        'crash_free_rate': None,
    }
    (HERE / 'received-log-summary.json').write_text(json.dumps(summary, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    projection = {
        'raw_export_sha256': digest(raw),
        'raw_export_bytes': len(raw),
        'raw_export_in_git': False,
        'kept_fields': FIELDS,
        'dropped_fields': sorted(set(key for row in source for key in row) - set(FIELDS)),
        'timestamp_note': 'timestamp_precise converted from exported epoch nanoseconds to UTC milliseconds; export precision retained as far as represented',
        'sanitized_csv_sha256': digest((HERE / 'received-events.sanitized.csv').read_bytes()),
        'privacy_note': 'Technical projection excludes row IDs, trace, org/project numeric IDs, SDK/sampling/retention/enrichment fields; no claim of identifying unique users.',
    }
    (HERE / 'projection-provenance.json').write_text(json.dumps(projection, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(json.dumps({'received_logs': len(source), 'release_counts': {row['label']: row['received_logs'] for row in release_rows}, 'raw_export_kept_private': True}))


if __name__ == '__main__':
    main()
