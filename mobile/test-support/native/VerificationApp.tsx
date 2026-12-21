import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { Button, Linking, ScrollView, StyleSheet, Text } from 'react-native';
import { runM6SearchStress } from './runM6SearchStress';
import { runOcrSmoke } from './runOcrSmoke';
import { runStorageSmoke, verifyStorageRestart } from './runStorageSmoke';
import { prepareNativeOcrFixtures, runNativeOcrSmoke } from './runNativeOcrSmoke';
import { runSaveSmoke, runSaveRestartSmoke } from './runSaveSmoke';
import { runSubjectSmoke,runSubjectRestartSmoke } from './runSubjectSmoke';
import { runOcrSearchSmoke,verifyOcrSearchRestart } from './runOcrSearchSmoke';
import { runSearchLatency, verifySearchLatencyRestart } from './runSearchLatency';
import { runOcrBenchmark } from './runOcrBenchmark';
const CaptureVerificationHost=lazy(()=>import('./CaptureVerificationHost'));
const DocumentVerificationHost=lazy(()=>import('./DocumentVerificationHost'));
const CatalogVerificationHost=lazy(()=>import('./CatalogVerificationHost'));
const BatchVerificationHost=lazy(()=>import('./BatchVerificationHost'));

export function VerificationApp() {
  const [result, setResult] = useState('Ready');
  const [busy, setBusy] = useState(false);
  const [ocrPrepared, setOcrPrepared] = useState(false);
  const [capture,setCapture]=useState(false);
  const [documents,setDocuments]=useState(false);
  const [batch,setBatch]=useState(false);
  const [catalog,setCatalog]=useState(false);
  const stressActive=useRef(false);
  async function stress(){
    if(stressActive.current)return;stressActive.current=true;
    setBusy(true);setResult('Measuring 1000-document / 10MiB synthetic fixture; no OCR engine');
    try{const r=await runM6SearchStress();setResult(`COMPLETE M6 stress ${r.documents} docs / ${r.ocrTextBytes} bytes; p50 ${r.p50Ms.toFixed(1)}ms p95 ${r.p95Ms.toFixed(1)}ms; compare with the latency target separately`);}
    catch{setResult('FAIL M6 synthetic search stress');}finally{stressActive.current=false;setBusy(false);}
  }
  useEffect(()=>{
    // The isolated debug entry asserts its package before this host is mounted.
    function intent(raw:string|null|undefined){if(raw==='smart-study-scanner-verification://m6-stress')void stress();}
    void Linking.getInitialURL().then(intent);
    const listener=Linking.addEventListener('url',event=>intent(event.url));return()=>listener.remove();
  },[]);
  async function run() {
    setBusy(true);
    try {
      const outcome = await runOcrSmoke();
      setResult(`PASS ${outcome.passed}/${outcome.total}: success, no text, failure`);
    } catch { setResult('FAIL: contract check'); }
    finally { setBusy(false); }
  }
  async function storage(restart: boolean) {
    setBusy(true);
    try {
      const outcome = await (restart ? verifyStorageRestart() : runStorageSmoke());
      setResult(`PASS ${restart ? 'restart' : 'storage'} ${outcome.passed}/${outcome.total} (native)`);
    } catch (error) {
      const step = error instanceof Error && /^StorageProbe[1-8]$/.test(error.message) ? error.message : 'check';
      setResult(`FAIL: native storage ${step}`);
    }
    finally { setBusy(false); }
  }
  async function nativeOcr(prepare: boolean) {
    setBusy(true);
    if (prepare) setOcrPrepared(false);
    setResult(prepare ? 'Preparing local synthetic fixtures...' : 'Running native OCR checks...');
    try {
      if (prepare) {
        const outcome = await prepareNativeOcrFixtures();
        setOcrPrepared(true);
        setResult(`PASS fixtures ${outcome.passed}/${outcome.total} (local)`);
      } else {
        const outcome = await runNativeOcrSmoke();
        setResult(`PASS native OCR ${outcome.passed}/${outcome.total}; chars ${outcome.englishChars}/${outcome.vietnameseChars}; median ${outcome.medianMs}ms`);
      }
    } catch (error) {
      const step = error instanceof Error && /^(NativeOcrProbe[1-8]|NativeOcrFixturesUnavailable)$/.test(error.message) ? error.message : 'check';
      setResult(`FAIL: native OCR ${step}`);
    } finally { if (!prepare) setOcrPrepared(false); setBusy(false); }
  }
  async function save(restart: boolean) {
    setBusy(true);
    setResult('Running public Save checks...');
    try {
      const outcome = await (restart ? runSaveRestartSmoke() : runSaveSmoke());
      setResult(`PASS public Save ${restart ? 'restart ' : ''}${outcome.passed}/${outcome.total} (native)`);
    } catch { setResult('FAIL: public Save check'); }
    finally { setBusy(false); }
  }
  async function subjects(restart:boolean) {
    setBusy(true); setResult('Running public Subject checks...');
    try { const outcome=await (restart ? runSubjectRestartSmoke() : runSubjectSmoke()); setResult(`PASS public Subjects ${restart ? 'restart ' : ''}${outcome.passed}/${outcome.total} (native)`); }
    catch { setResult('FAIL: public Subjects check'); } finally { setBusy(false); }
  }
  async function ocrSearch(restart: boolean) {
    setBusy(true); setResult('Running OCR lifecycle and Search checks...');
    try { const outcome = await (restart ? verifyOcrSearchRestart() : runOcrSearchSmoke()); setResult(`PASS OCR+Search ${restart ? 'restart ' : ''}${outcome.passed}/${outcome.total} (native SQLite/FTS, Fake engine)`); }
    catch (error) { const probe = error instanceof Error && /^(OcrSearch(Probe\d+(:[A-Za-z-]+)?|Save:[A-Za-z]+))$/.test(error.message) ? error.message : 'check'; setResult(`FAIL: OCR lifecycle/Search ${probe}`); } finally { setBusy(false); }
  }
  async function latency(restart: boolean) {
    setBusy(true); setResult(restart ? 'Measuring cold query after restart...' : 'Seeding synthetic corpus and measuring query latency...');
    try {
      if (restart) { const outcome = await verifySearchLatencyRestart(); setResult(`PASS latency restart ${outcome.documents} docs, ${outcome.hits} hits, cold ${outcome.coldMs}ms (${outcome.engine})`); }
      else { const outcome = await runSearchLatency(); setResult(`PASS latency ${outcome.documents} docs x${outcome.samples}: cold ${outcome.coldMs}ms, p50 ${outcome.p50Ms}ms, p95 ${outcome.p95Ms}ms, ${outcome.hits} hits`); }
    } catch (error) { const probe = error instanceof Error && /^Latency(Probe\d(:[A-Za-z]+)?|Restart(:[A-Za-z]+)?)$/.test(error.message) ? error.message : 'check'; setResult(`FAIL: search latency ${probe}`); } finally { setBusy(false); }
  }
  async function benchmark() {
    setBusy(true); setResult('Running the real ML Kit benchmark on the pushed corpus...');
    try {
      const outcome = await runOcrBenchmark();
      setResult(`PASS bench ${outcome.samples}/${outcome.requested} (${outcome.failures} skipped, no_text ${outcome.noText}, exact ${outcome.exact}): scored ${outcome.scored}, unscorable ${outcome.unscorable} (${outcome.unscorableWithText} with text); CER ${outcome.cer ?? 'n/a'}, WER ${outcome.wer ?? 'n/a'}, keyword recall ${outcome.keywordRecall ?? 'n/a'}, median ${outcome.medianMs}ms, p95 ${outcome.p95Ms}ms; groups ${outcome.groups}; worst ${outcome.worst}`);
    } catch (error) { const probe = error instanceof Error && /^BenchProbe:[a-z-]+$/.test(error.message) ? error.message : 'check'; setResult(`FAIL: OCR benchmark ${probe}`); } finally { setBusy(false); }
  }
  if(catalog) return <Suspense fallback={<Text>Opening Catalog verification</Text>}><CatalogVerificationHost onClose={()=>setCatalog(false)} /></Suspense>;
  if(batch) return <Suspense fallback={<Text>Opening Batch verification</Text>}><BatchVerificationHost onClose={()=>setBatch(false)} /></Suspense>;
  if(capture) return <Suspense fallback={<Text>Opening Capture verification</Text>}><CaptureVerificationHost onClose={()=>setCapture(false)} /></Suspense>;
  if(documents) return <Suspense fallback={<Text>Opening document verification</Text>}><DocumentVerificationHost onClose={() => setDocuments(false)} /></Suspense>;
  return <ScrollView contentContainerStyle={styles.root}>
    <Text accessibilityRole="header" style={styles.title}>Verification • Fake OCR</Text>
    <Text>Debug test app • App telemetry off • Native OCR only by explicit probe</Text>
    <Button title="Run OCR contract checks" disabled={busy} onPress={run} />
    <Button title="Run native storage checks" disabled={busy} onPress={() => storage(false)} />
    <Button title="Verify storage after restart" disabled={busy} onPress={() => storage(true)} />
    <Button title="Prepare native OCR fixtures" disabled={busy} onPress={() => nativeOcr(true)} />
    <Button title="Run native OCR checks" disabled={busy || !ocrPrepared} onPress={() => nativeOcr(false)} />
    <Button title="Run public Save checks" disabled={busy} onPress={() => save(false)} />
    <Button title="Verify Save after restart" disabled={busy} onPress={() => save(true)} />
    <Button title="Run public Subject checks" disabled={busy} onPress={() => subjects(false)} />
    <Button title="Verify Subjects after restart" disabled={busy} onPress={() => subjects(true)} />
    <Button title="Run OCR lifecycle and Search checks" disabled={busy} onPress={() => ocrSearch(false)} />
    <Button title="Verify OCR and Search after restart" disabled={busy} onPress={() => ocrSearch(true)} />
    <Button title="Measure local search latency" disabled={busy} onPress={() => latency(false)} />
    <Button title="Measure M6 synthetic 1000-document search" disabled={busy} onPress={()=>{void stress();}} />
    <Button title="Measure cold query after restart" disabled={busy} onPress={() => latency(true)} />
    <Button title="Run OCR benchmark on pushed corpus" disabled={busy} onPress={benchmark} />
    <Button title="Open Capture failure verification" disabled={busy} onPress={()=>setCapture(true)} />
    <Button title="Open document UI verification" disabled={busy} onPress={()=>setDocuments(true)} />
    <Button title="Open Batch verification" disabled={busy} onPress={()=>setBatch(true)} />
    <Button title="Open Catalog verification" disabled={busy} onPress={()=>setCatalog(true)} />
    <Text accessibilityRole="alert">{result}</Text>
  </ScrollView>;
}
const styles = StyleSheet.create({ root: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 20, backgroundColor: 'white' }, title: { fontSize: 24, fontWeight: '700' } });
