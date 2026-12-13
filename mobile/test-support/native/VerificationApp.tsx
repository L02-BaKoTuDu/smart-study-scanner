import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { runOcrSmoke } from './runOcrSmoke';
import { runStorageSmoke, verifyStorageRestart } from './runStorageSmoke';

export function VerificationApp() {
  const [result, setResult] = useState('Ready');
  const [busy, setBusy] = useState(false);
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
  return <View style={styles.root}>
    <Text accessibilityRole="header" style={styles.title}>Verification • Fake OCR</Text>
    <Text>Debug test app • No telemetry • No native OCR</Text>
    <Button title="Run OCR contract checks" disabled={busy} onPress={run} />
    <Button title="Run native storage checks" disabled={busy} onPress={() => storage(false)} />
    <Button title="Verify storage after restart" disabled={busy} onPress={() => storage(true)} />
    <Text accessibilityRole="alert">{result}</Text>
  </View>;
}
const styles = StyleSheet.create({ root: { flex: 1, justifyContent: 'center', padding: 24, gap: 20, backgroundColor: 'white' }, title: { fontSize: 24, fontWeight: '700' } });
