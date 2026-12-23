import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import type { DocumentDetail } from '../domain/documents';
import { Icon, type IconName } from '../../../shared/ui/Icon';
import { colors, type } from '../../../shared/theme/tokens';
import { documentOcrLabel } from './documentOcrLabel';

/** Recognition outcome, not a claim of transcription accuracy. */
export function DocumentOcrStatus({state}:{state:DocumentDetail['ocrState']}) {
  const color=state==='completed'?colors.success:state==='failed'?colors.danger:colors.secondary;
  const icon:IconName=state==='completed'?'check':state==='failed'?'warning':state==='pending'?'clock':'file';
  return <View style={s.row}>
    {state==='processing'?<ActivityIndicator size="small" color={colors.primary} accessible={false}/>:<Icon name={icon} color={color} size={16}/>}
    <Text style={[s.text,{color}]}>{documentOcrLabel(state)}</Text>
  </View>;
}
const s=StyleSheet.create({row:{flexDirection:'row',gap:4,alignItems:'center'},text:{...type.caption,flexShrink:1}});
