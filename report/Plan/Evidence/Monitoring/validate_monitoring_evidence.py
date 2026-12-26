"""Validate the report-only monitoring package without app runs or network access."""
from pathlib import Path
from collections import Counter
import csv
import hashlib
import json
import math
import re
import statistics
import subprocess
import urllib.parse

HERE = Path(__file__).resolve().parent
BASE = HERE.parents[1]
ROOT = BASE.parents[1]
errors = []
passed = []
eol_only = []


def check(ok, name):
    (passed if ok else errors).append(name)


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def matches_content(path, expected):
    """Permit only Git's CRLF checkout conversion, never arbitrary text edits."""
    raw = path.read_bytes()
    return (hashlib.sha256(raw).hexdigest() == expected or
            hashlib.sha256(raw.replace(b'\r\n', b'\n')).hexdigest() == expected)


manifest = json.loads((BASE / 'Evidence/source-manifest.json').read_text(encoding='utf-8'))
entries = manifest['sources']
check(len(entries) == len({row['id'] for row in entries}), 'Unique source IDs')
for entry in entries:
    file = (BASE / entry['path']).resolve()
    check(file.is_relative_to(BASE) and file.is_file(), 'Indexed local file: ' + entry['id'])
    if file.is_file():
        exact = sha(file) == entry['sha256']
        normalized = hashlib.sha256(file.read_bytes().replace(b'\r\n', b'\n')).hexdigest() == entry['sha256']
        if not exact and normalized:
            eol_only.append(entry['id'])
        check(exact or normalized, 'Indexed content hash (exact or CRLF-only): ' + entry['id'])

summary = json.loads((HERE / 'received-log-summary.json').read_text(encoding='utf-8'))
provenance = json.loads((HERE / 'projection-provenance.json').read_text(encoding='utf-8'))
rows = list(csv.DictReader((HERE / 'received-events.sanitized.csv').open(encoding='utf-8', newline='')))
check(len(rows) == summary['exported_rows'] == summary['dashboard_rows_at_export'] == 223, '223 rows reconciled to observed dashboard')
check(set(rows[0]) == set(provenance['kept_fields']), 'Strict projection columns')
check(not any(key in rows[0] for key in ['id', 'trace', 'organization.id', 'project.id', 'user', 'request', 'ocrText', 'title', 'query']), 'No excluded identifier/content columns')
check(matches_content(HERE / 'received-events.sanitized.csv', provenance['sanitized_csv_sha256']), 'Projection provenance content hash (exact or CRLF-only)')
counts = Counter(row['message'] for row in rows)
check(all(counts.get(name, 0) == value for name, value in summary['by_event'].items()), 'All nine event counters recalculated')
check(sum(counts.values()) == 223, 'Event counters sum to received rows')
releases = Counter(row['release'] for row in rows)
check(all(releases[item['release']] == item['received_logs'] for item in summary['by_release']), 'Release counters recomputed')
v12 = [row for row in rows if row['release'] == 'com.smartstudyscanner.mobile@1.0.0+12']
check(len(v12) == 32 and all(row['environment'] == 'evaluation' for row in v12), 'v12 dashboard filter reconciles to 32 received logs')
check(Counter(row['message'] for row in v12) == {'document.saved': 9, 'ocr.started': 9, 'ocr.completed': 9, 'search.performed': 5}, 'v12 event breakdown')
check(Counter(row['outcome'] for row in rows if row['message'] == 'ocr.completed') == {'recognized': 56, 'no_text': 7}, 'Completed outcomes are counts, not accuracy')
for item in summary['recorded_durations']:
    release = next(row['release'] for row in summary['by_release'] if row['label'] == item['label'])
    values = sorted(float(row['duration_ms']) for row in rows if row['release'] == release and row['message'] == item['event'] and row['duration_ms'])
    check(len(values) == item['n'] and statistics.median(values) == item['median_ms'] and values[math.ceil(.95 * len(values)) - 1] == item['p95_nearest_rank_ms'], 'Duration statistics: ' + item['label'] + '/' + item['event'])
check(all(summary[name] is None for name in ['unique_users', 'delivery_rate', 'ocr_accuracy', 'crash_free_rate']), 'Unsupported metrics remain unavailable')

fresh = [row for row in entries if row['id'] in manifest['monitoring_update']['added_source_ids']]
generated = [BASE / row['path'] for row in fresh if row['category'] == 'generated']
generated += [BASE / 'Plan.md', BASE / 'Source_Index.md', BASE / 'Images/Inventory.md', BASE / 'Documents/Monitoring/implemented-monitoring-and-results.md']
for file in generated:
    if file.suffix != '.md':
        continue
    for link in re.findall(r'\]\((<[^>]+>|[^)\s]+)\)', file.read_text(encoding='utf-8')):
        link = link.strip('<>')
        if re.match(r'https?://|mailto:|#', link):
            continue
        target = (file.parent / urllib.parse.unquote(link.split('#')[0])).resolve()
        check(target.is_relative_to(BASE) and target.is_file(), 'Portable link: ' + file.name + ' -> ' + link)

patterns = [r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
            r'\b(?:gh[pousr]_[A-Za-z0-9]{24,}|github_pat_[A-Za-z0-9_]{30,})',
            r'https://[a-f0-9]{24,64}@[^\s/]*sentry[^\s/]*',
            r'\b\d{1,3}(?:\.\d{1,3}){3}\b']
for file in [HERE / row['path'].split('/')[-1] for row in fresh if row['path'].startswith('Evidence/Monitoring/')]:
    if file.suffix in {'.csv', '.json'}:
        text = file.read_text(encoding='utf-8')
        check(not any(re.search(pattern, text) for pattern in patterns), 'Technical data secret/IP scan: ' + file.name)
check(not any(file.name.endswith('.raw.jsonl') or file.suffix.lower() in {'.apk', '.jks', '.keystore', '.pem'} for file in BASE.rglob('*') if file.is_file()), 'No raw exports/APKs/signing material in report bundle')
policy = BASE / 'Documents/Monitoring/v11-diagnostics-release.md'
policy_blob = subprocess.check_output(['git', 'show', '388d07798e33044a756ff2893532d1694d6bae98:mobile/docs/v11-diagnostics-release.md'], cwd=ROOT)
check(policy.read_bytes().replace(b'\r\n', b'\n') == policy_blob.replace(b'\r\n', b'\n'), 'New policy content matches source Git blob, allowing checkout EOL conversion only')
check(subprocess.run(['git', 'diff', '--check', '--', 'report'], cwd=ROOT, capture_output=True).returncode == 0, 'Report diff whitespace check')
result = {'result': 'PASS' if not errors else 'FAIL', 'passed_checks': len(passed), 'errors': errors,
          'checkout_eol_only_sources': eol_only,
          'row_count': len(rows), 'v12_row_count': len(v12), 'boundary': 'Document/data validation only; not an app test, privacy certification or participant study'}
(HERE / 'validation-result.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
print(json.dumps(result, ensure_ascii=False, indent=2))
raise SystemExit(1 if errors else 0)
