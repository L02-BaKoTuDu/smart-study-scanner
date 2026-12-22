import { Alert, ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { Image } from 'expo-image';
import logo from '../../../../assets/brand/app-logo.png';
import { Screen } from '../../../shared/ui/Screen';
import { ActionButton } from '../../../shared/ui/Feedback';
import { colors, space, type } from '../../../shared/theme/tokens';

const integrations=[
  {title:'Auto-sync notes to Notion',description:'Export structured cards directly to your workspace'},
  {title:'Google Docs Lecture Transcripts',description:'Append high-confidence OCR text into live Doc'},
] as const;

export function SettingsScreen({onPrivacy,onInstructions}:{onPrivacy:()=>void;onInstructions:()=>void}) {
  return <Screen><ScrollView contentContainerStyle={s.content}>
    <Text accessibilityRole="header" style={s.title}>Settings</Text>
    <View style={s.brand}><Image source={logo} style={s.logo} contentFit="contain" accessible={false}/><Text style={s.brandName}>Smart Study Scanner</Text></View>
    <Text accessibilityRole="header" style={s.section}>Privacy & help</Text>
    <ActionButton label="Privacy information" onPress={onPrivacy}/>
    <Text style={s.body}>Technical diagnostics start automatically to help evaluate reliability. Your photos and recognized text stay on this device.</Text>
    <ActionButton label="Instructions for use" onPress={onInstructions}/>
    <Text accessibilityRole="header" style={s.section}>Cloud Sync & Integrations</Text>
    <Text style={s.body}>Coming in the next phase. Both integrations are off; no notes or recognized text are sent to these services.</Text>
    {integrations.map(integration=><View key={integration.title} style={s.integration}>
      <View style={s.copy}><Text style={s.label}>{integration.title}</Text><Text style={s.body}>{integration.description}</Text><Text style={s.status}>Off · Available in the next phase</Text></View>
      <Switch accessibilityLabel={integration.title} accessibilityHint="Not available yet. Shows information about the next phase." value={false}
        onValueChange={()=>Alert.alert('Available in the next phase',`${integration.title} will be available in the next phase. It remains off and no data is synced.`)} />
    </View>)}
    <Text style={s.body}>Scanning, organizing and searching your library work offline.</Text>
  </ScrollView></Screen>;
}
const s=StyleSheet.create({
  content:{padding:space.lg,paddingBottom:space.xl,gap:space.lg},title:{...type.title,color:colors.text},
  brand:{alignItems:'center',gap:space.sm,paddingVertical:space.sm},logo:{width:100,height:100},brandName:{...type.compact,color:colors.text,textAlign:'center'},
  section:{...type.compact,color:colors.text,marginTop:space.sm},body:{...type.body,color:colors.secondary},
  integration:{borderWidth:1,borderColor:colors.border,borderRadius:12,padding:space.md,flexDirection:'row',alignItems:'center',gap:space.sm},
  copy:{flex:1,gap:space.sm},label:{...type.card,color:colors.text},status:{...type.caption,color:colors.secondary},
});
