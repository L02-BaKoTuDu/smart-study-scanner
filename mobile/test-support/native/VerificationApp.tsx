import { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { runOcrSmoke } from './runOcrSmoke';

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
  return <View style={styles.root}>
    <Text accessibilityRole="header" style={styles.title}>Verification • Fake OCR</Text>
    <Text>Debug test app • No telemetry • No native OCR</Text>
    <Button title="Run OCR contract checks" disabled={busy} onPress={run} />
    <Text accessibilityRole="alert">{result}</Text>
  </View>;
}
const styles = StyleSheet.create({ root: { flex: 1, justifyContent: 'center', padding: 24, gap: 20, backgroundColor: 'white' }, title: { fontSize: 24, fontWeight: '700' } });
