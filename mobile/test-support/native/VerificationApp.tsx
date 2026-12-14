import { lazy, Suspense, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text } from 'react-native';
import { runOcrSmoke } from './runOcrSmoke';
import { runStorageSmoke, verifyStorageRestart } from './runStorageSmoke';
import { prepareNativeOcrFixtures, runNativeOcrSmoke } from './runNativeOcrSmoke';
import { runSaveSmoke, runSaveRestartSmoke } from './runSaveSmoke';
import { runSubjectSmoke,runSubjectRestartSmoke } from './runSubjectSmoke';
const CaptureVerificationHost=lazy(()=>import('./CaptureVerificationHost'));

export function VerificationApp() {
  const [result, setResult] = useState('Ready');
  const [busy, setBusy] = useState(false);
  const [ocrPrepared, setOcrPrepared] = useState(false);
  const [capture,setCapture]=useState(false);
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
  if(capture) return <Suspense fallback={<Text>Opening Capture verification</Text>}><CaptureVerificationHost onClose={()=>setCapture(false)} /></Suspense>;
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
    <Button title="Open Capture failure verification" disabled={busy} onPress={()=>setCapture(true)} />
    <Text accessibilityRole="alert">{result}</Text>
  </ScrollView>;
}
const styles = StyleSheet.create({ root: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 20, backgroundColor: 'white' }, title: { fontSize: 24, fontWeight: '700' } });
