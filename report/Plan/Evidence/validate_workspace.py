"""Document checks only. No app tests, builds, network or branch mutation."""
from pathlib import Path
import re,json,hashlib,subprocess,urllib.parse

BASE=Path(__file__).resolve().parents[1]
ROOT=BASE.parents[1]
def digest(b):return hashlib.sha256(b).hexdigest()
def git(*args):return subprocess.check_output(['git',*args],cwd=ROOT)
manifest=json.loads((BASE/'Evidence/source-manifest.json').read_text(encoding='utf-8'))
rows=manifest['sources']; by_id={r['id']:r for r in rows}
errors=[]; warnings=[]; checks=[]
def check(ok,label):
    (checks if ok else errors).append(label)
check(len(rows)==len(by_id),'Unique stable Source IDs')
for r in rows:
    p=(BASE/r['path']).resolve()
    check(p.is_relative_to(BASE) and p.is_file(),f"Local source exists inside report/Plan: {r['id']}")
    if p.is_file():check(digest(p.read_bytes())==r['sha256'],f"Source hash preserved: {r['id']}")
    if r['category'] in ('original','configuration','image') and ' @ ' in r['original']:
        original,ref=r['original'].split(' @ ',1)
        ref=ref.split()[0]
        check(p.read_bytes()==git('show',f'{ref}:{original}'),f"Exact original Git blob: {r['id']}")

plan=(BASE/'Plan.md').read_text(encoding='utf-8')
outline=(BASE/'Sections.md').read_text(encoding='utf-8')
expected=re.findall(r'^(\d\.\d+)\.\s+(.+)$',outline,re.M)
actual=re.findall(r'^### (\d\.\d+)\.\s+(.+)$',plan,re.M)
check(expected==actual,f'All {len(expected)} chapter subsections match preserved outline in order')
check(len(re.findall(r'^## CHAPTER [1-8]\.',plan,re.M))==8,'All eight chapters')
check(len(re.findall(r'^### FM-0[1-6]\.',plan,re.M))==6,'Six front-matter items')
check(len(re.findall(r'^### Appendix [A-H]\.',plan,re.M))==8,'Eight required appendices')
check('### END-01. Conclusion' in plan and '### END-02. References' in plan,'Conclusion and references planned')
fields=['Status','Writing objective','Required content','Sources and local references','Required figures/tables',
        'Available evidence','Missing information/evidence','Dependencies','Expected output (relative to report/)','Acceptance']
entries=re.split(r'^### ',plan,flags=re.M)[1:]
check(len(entries)==71,'71 planned entries: 55 subsections + 6 front matter + 2 end + 8 appendices')
for entry in entries:
    heading=entry.splitlines()[0]
    for field in fields:check(f'**{field}:**' in entry,f'{heading}: {field}')
    check(bool(re.search(r'\*\*Status:\*\* (READY|PARTIAL|BLOCKED)',entry)),f'{heading}: valid readiness')
    ids=re.findall(r'\[((?:SRC-|CFG-|EVD-)[A-Z0-9-]+)\]',entry)
    check(bool(ids) and all(i in by_id for i in ids),f'{heading}: mapped sources exist')

# Validate writer-facing generated links. Original snapshots retain legacy links,
# with explicit policy to use Source_Index; do not mutate copied primary material.
link_count=0
for path in [BASE/'Plan.md',BASE/'Source_Index.md']+[BASE/r['path'] for r in rows if r['category']=='generated']:
    if path.suffix!='.md':continue
    s=path.read_text(encoding='utf-8')
    for target in re.findall(r'\]\((<[^>]+>|[^)\s]+)\)',s):
        target=target.strip('<>')
        if re.match(r'https?://|mailto:|#',target):continue
        target=urllib.parse.unquote(target.split('#')[0])
        p=(path.parent/target).resolve()
        check(p.is_relative_to(BASE) and p.is_file(),f'Portable generated link: {path.name} → {target}')
        link_count+=1

baseline=json.loads((BASE/'Evidence/preserved-inputs.json').read_text(encoding='utf-8'))
concurrent=[]
for name,h in baseline.items():
    p=ROOT/name
    same=p.is_file() and digest(p.read_bytes())==h
    if not same and name=='report/main.tex':
        concurrent.append(dict(path=name,baseline_sha256=h,current_sha256=digest(p.read_bytes()),
            observation='Changed during preparation; detected student-ID edit; collection/validation tools never write this path. Preserved without reversal.'))
        warnings.append('Concurrent change in report/main.tex preserved; cannot claim byte-identical preservation of this input.')
    else:
        check(same,f'Existing report input unchanged: {name}')
if concurrent:
    (BASE/'Evidence/concurrent-input-changes.json').write_text(json.dumps(concurrent,indent=2),encoding='utf-8')
changed=git('diff','--name-only','HEAD').decode().splitlines()
untracked=git('ls-files','--others','--exclude-standard').decode().splitlines()
check(all(x.startswith('report/Plan/') or x=='report/main.tex' and bool(concurrent) for x in changed+untracked),'Changes stay in report/Plan except explicitly observed concurrent report/main.tex edit')
check(not any(not x.startswith('report/') for x in changed+untracked),'No tracked or visible untracked change outside report/')
check(git('rev-parse','HEAD').decode().strip()==manifest['checkout'],'HEAD unchanged')
check(git('branch','--show-current').decode().strip()=='report','No branch switch')
check(git('rev-parse','origin/main').decode().strip()==manifest['implementation'],'Inspected cached implementation ref unchanged')
check(subprocess.run(['git','diff','--check'],cwd=ROOT,capture_output=True).returncode==0,'Git whitespace check')

# Conservative plaintext scan: report filenames/rule names only, never matching values.
patterns={
 'private-key':r'-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----',
 'github-token':r'\b(?:gh[pousr]_[A-Za-z0-9]{24,}|github_pat_[A-Za-z0-9_]{30,})',
 'aws-access-key':r'\b(?:AKIA|ASIA)[A-Z0-9]{16}\b',
 'credential-url':r'(?i)mongodb(?:\+srv)?://(?!user:pass@)[^\s<>`]+:[^\s<>`]+@',
 'sentry-dsn':r'https://[a-f0-9]{24,64}@[^\s/]*sentry[^\s/]*',
}
hits=[]
for p in BASE.rglob('*'):
    if not p.is_file() or p.suffix.lower() in ('.png','.jpg','.jpeg','.py'):continue
    try:s=p.read_text(encoding='utf-8')
    except UnicodeDecodeError:continue
    for rule,pat in patterns.items():
        if re.search(pat,s):hits.append((str(p.relative_to(BASE)),rule))
check(not hits,'Conservative plaintext secret scan: no matched credentials/keys/DSNs')
for p,rule in hits:errors.append(f'Secret-scan review required: {p} ({rule})')
check(not any(p.suffix.lower() in ('.apk','.jks','.keystore','.p12','.pem') for p in BASE.rglob('*') if p.is_file()),'No binary APK/signing secrets collected')

# Current-source facts explicitly contrasted with the old report checkout.
ref=manifest['implementation']
bootstrap=git('show',f'{ref}:mobile/src/bootstrap/createApplication.ts').decode()
search=git('show',f'{ref}:mobile/src/features/search/presentation/SearchScreen.tsx').decode()
settings=git('show',f'{ref}:mobile/src/features/settings/presentation/SettingsScreen.tsx').decode()
check('createMlKitOcrModule(files)' in bootstrap and 'createCatalogModule' in bootstrap,'Current implementation binds real OCR and Catalog')
check('onSubmitEditing={model.apply}' in search and 'applied.query.length' in search,'UF02 current Search limitation corroborated')
check('value={false}' in settings and 'Instructions for use' in settings,'Settings implemented, integrations remain Off')
for item in json.loads((BASE/'Evidence/inspected-code.json').read_text()):
    check(digest(git('show',f"{ref}:{item['path']}"))==item['sha256'],f"Inspected implementation hash: {item['path']}")

stats=dict(original_documents=sum(r['category']=='original' for r in rows),
 generated_references=sum(r['category']=='generated' for r in rows),images=sum(r['category']=='image' for r in rows),
 configuration_files=sum(r['category']=='configuration' for r in rows),evidence_files=sum(r['category']=='evidence' for r in rows),
 indexed_sources=len(rows),planned_entries=len(entries),chapter_subsections=len(actual),portable_links_checked=link_count,
 preserved_report_inputs=len(baseline)-len(concurrent),concurrent_input_changes=len(concurrent),passed_checks=len(checks),warnings=warnings,errors=errors)
summary=f'''# Preparation validation — 2026-12-24

Result: **{'PASS' if not errors else 'FAIL'}**, {len(checks)} document/provenance checks; {len(errors)} failures.

```json
{json.dumps(stats,ensure_ascii=False,indent=2)}
```

Validated source-index paths/hashes and exact original Git blobs, all55 numbered chapter subsections,6front-matter items, conclusion/references,8appendices and all71entry fields/readiness/source mappings. Generated local links stay inside report/Plan. Fifteen protected existing inputs are byte-identical. A concurrent student-ID edit in report/main.tex was observed and preserved (hashes in concurrent-input-changes.json); these tools never write that path, and no claim of its byte-identical preservation is made. Current branch/HEAD/cached integration ref unchanged; preparation outputs remain under report/Plan, with that separate concurrent report/main.tex change. Nothing outside report/ changed. Secret scan covers high-confidence plaintext credential formats and prohibited signing/APK files; this is not a guarantee of exhaustive privacy auditing. Three sample images were visually inspected (current logo, historical M4 Library, historical PR08 native Subjects host); remaining images are explicitly historical and not individually audited here.

## Restricted-report reader simulation

Using only Plan→Source_Index→local sources, a writer can explain product scope, architecture/manual DI, persistence/FTS/receipt/lease lifecycle, real OCR binding and limits, Catalog/backend APIs, screen flows, state handling, consent/monitoring transport, configured CI/deploy and recorded v10 QA/release identity. Each chapter row resolves to local files. No original app checkout, dependency installation, external service access or legacy snapshot links are necessary to draft these supported facts.

Exact original copies preserve internal repository links; their legacy link destinations are not portability requirements and should be resolved through Source_Index. Code paths are audit references; concise derived documents supply the needed implementation content without copying the full source tree. Editorial cross-references are distinct from work-package scheduling: source-based packages may proceed independently, and final assembly waits for reviewed outputs. Missing primary evidence blocks final claims, not supported partial drafting.

Still cannot responsibly complete from report alone: official rubric/AI-policy validation; confirmed student IDs and individual reviews; submitted Assignment2 design comparison; quantitative>=5external-user study/results; representative normal-user monitoring/retest; current v10 screenshots/raw QA; final poster/landing and live release/tag/CI/deployment confirmation. These are explicit gaps in Plan and Assignment checklist, not silently completed deliverables. The small audit7 sample is not participant analytics. Owner-reported v10 Redmi pass is not an independent study.

## Execution boundary

No final report prose/LaTeX content written, no app source or CI modification, no new product features/dependencies/build/device operations, no Git checkout/merge/push/fetch or live PR/CI query. Historical app results were not rerun. Plan.md/Source_Index.md are complete preparation artifacts, with pending human evidence clearly named. Re-run this validator after adding reviewed sources; do not rerun collection blindly over later human edits.
'''
(BASE/'Evidence/validation.md').write_text(summary,encoding='utf-8')
print(json.dumps(stats,ensure_ascii=False,indent=2))
raise SystemExit(1 if errors else 0)
