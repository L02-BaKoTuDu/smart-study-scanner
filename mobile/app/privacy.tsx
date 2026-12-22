import { useSyncExternalStore } from 'react';
import { ScrollView,StyleSheet,Text } from 'react-native';
import { useRouter } from 'expo-router';
import { appMonitoring,flushMonitoringAudit,monitoringAuditEnabled } from '../src/bootstrap/monitoring';
import { Screen } from '../src/shared/ui/Screen';
import { ActionButton } from '../src/shared/ui/Feedback';
import { colors,type } from '../src/shared/theme/tokens';

export default function PrivacyRoute(){
  const state=useSyncExternalStore(appMonitoring.subscribe,appMonitoring.getSnapshot,appMonitoring.getSnapshot),router=useRouter();
  return <Screen><ScrollView contentContainerStyle={s.content}>
    <ActionButton label="Back to Settings" onPress={()=>router.back()}/>
    <Text accessibilityRole="header" style={s.heading}>Privacy information</Text>
    <Text style={s.body}>Scanning and search work offline. Technical diagnostics start automatically when the app opens to help the team evaluate reliability.</Text>
    <Text style={s.body}>The app sends technical event names, outcomes, durations and counts to our Sentry project when a network connection is available. Photos, recognized text, titles, search terms and file paths are excluded.</Text>
    <Text style={s.body}>Diagnostics cannot be switched off in this evaluation version. Offline logs may be dropped; they are not stored for later upload.</Text>
    <Text accessibilityRole="alert" style={s.body}>{state.enabled?'Technical diagnostics active':state.busy?'Starting diagnostics…':'Diagnostics unavailable'}</Text>
    {!state.ready&&<Text style={s.body}>Diagnostics are unavailable in this build.</Text>}
    {state.error&&<Text style={s.body}>Diagnostics could not start. Your library still works.</Text>}
    {monitoringAuditEnabled&&<ActionButton label="Audit checkpoint" onPress={()=>{void flushMonitoringAudit();}}/>}
  </ScrollView></Screen>;
}
const s=StyleSheet.create({content:{padding:16,gap:16,paddingBottom:40},heading:{...type.title,color:colors.text},body:{...type.body,color:colors.text}});
