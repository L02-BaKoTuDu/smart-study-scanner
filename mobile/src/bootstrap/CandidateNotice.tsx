import Constants from 'expo-constants';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, type } from '../shared/theme/tokens';

/** Build-time identity only. Never selects an engine or enables monitoring. */
export function CandidateNotice() {
  const stage=Constants.expoConfig?.extra?.releaseStage;
  if (stage !== 'pre-integration' && stage !== 'integration') return null;
  const integrated=stage==='integration';
  return <SafeAreaView edges={['top']} style={styles.banner}>
    <Text accessibilityRole="header" style={styles.text}>{integrated?'INTEGRATION / ML KIT OCR':'PRE-INTEGRATION / OCR UNAVAILABLE'}</Text>
    <Text style={styles.text}>{integrated?(Constants.expoConfig?.extra?.monitoring==='session-opt-in'?'Internal candidate · diagnostics require consent · final acceptance pending.':'Internal candidate · monitoring off · final acceptance pending.'):'Internal candidate · saved images and title search are available.'}</Text>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  banner:{backgroundColor:colors.muted,paddingHorizontal:12,paddingBottom:8},
  text:{...type.caption,color:colors.text},
});
