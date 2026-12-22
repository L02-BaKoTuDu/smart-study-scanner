import { useSyncExternalStore } from 'react';
import { ScrollView,StyleSheet,Text,View } from 'react-native';
import { useRouter } from 'expo-router';
import { appMonitoring,flushMonitoringAudit,monitoringAuditEnabled } from '../src/bootstrap/monitoring';
import { Screen } from '../src/shared/ui/Screen';
import { ActionButton } from '../src/shared/ui/Feedback';
import { colors,type } from '../src/shared/theme/tokens';

export default function PrivacyRoute(){
  const state=useSyncExternalStore(appMonitoring.subscribe,appMonitoring.getSnapshot,appMonitoring.getSnapshot),router=useRouter();
  return <Screen><ScrollView contentContainerStyle={s.content}>
    <ActionButton label="Back to Settings" onPress={()=>router.back()}/>
    <Text accessibilityRole="header" style={s.heading}>Privacy & diagnostics</Text>
    <Text style={s.body}>Scanning and search work offline whether diagnostics are on or off.</Text>
    <Text style={s.body}>With your permission, this session sends technical event names, outcomes, durations and counts to our Sentry project. Photos, recognized text, titles, search terms and file paths are excluded.</Text>
    <Text style={s.body}>Diagnostics start off each time you open the app. You can withdraw permission here at any time. Offline logs may be dropped; they are not stored for later upload.</Text>
    <Text accessibilityRole="alert" style={s.body}>{state.enabled?'Diagnostics on for this session':state.busy?'Starting diagnostics…':'Diagnostics off'}</Text>
    {!state.ready&&<Text style={s.body}>Diagnostics are unavailable in this build.</Text>}
    {state.error&&<Text style={s.body}>Diagnostics could not start. Your library still works.</Text>}
    <View style={s.actions}>
      <ActionButton label="Allow diagnostics this session" disabled={!state.ready||state.busy||state.enabled} onPress={()=>{void appMonitoring.setConsent(true);}}/>
      <ActionButton label={state.consent?'Withdraw consent':'Keep diagnostics off'} onPress={()=>{void appMonitoring.setConsent(false);}}/>
    </View>
    {monitoringAuditEnabled&&<ActionButton label="Audit checkpoint" onPress={()=>{void flushMonitoringAudit();}}/>}
  </ScrollView></Screen>;
}
const s=StyleSheet.create({content:{padding:16,gap:16,paddingBottom:40},heading:{...type.title,color:colors.text},body:{...type.body,color:colors.text},actions:{gap:12}});
