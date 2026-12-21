import Constants from 'expo-constants';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, type } from '../shared/theme/tokens';

/** Build-time identity only. Never selects an engine or enables monitoring. */
export function CandidateNotice() {
  if (Constants.expoConfig?.extra?.releaseStage !== 'pre-integration') return null;
  return <SafeAreaView edges={['top']} style={styles.banner}>
    <Text accessibilityRole="header" style={styles.text}>PRE-INTEGRATION / OCR UNAVAILABLE</Text>
    <Text style={styles.text}>Internal candidate · saved images and title search are available.</Text>
  </SafeAreaView>;
}
const styles=StyleSheet.create({
  banner:{backgroundColor:colors.muted,paddingHorizontal:12,paddingBottom:8},
  text:{...type.caption,color:colors.text},
});
