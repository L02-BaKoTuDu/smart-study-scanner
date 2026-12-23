import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme/tokens';
import { Icon, type IconName } from './Icon';
export function ActionButton({ label,onPress,disabled=false,icon }: { label:string; onPress:() => void; disabled?:boolean; icon?:IconName }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button,{ opacity:disabled ? 0.4 : pressed ? 0.75 : 1 }]}>{icon&&<Icon name={icon} color={colors.surface} size={20}/>}<Text style={styles.buttonText}>{label}</Text></Pressable>;
}
export function Feedback({ title,message,loading=false,retry,icon,tone='neutral' }: { title:string; message?:string; loading?:boolean; retry?:() => void; icon?:IconName; tone?:'neutral'|'success'|'danger' }) {
  return <View style={styles.feedback}>{loading && <ActivityIndicator color={colors.primary} accessibilityLabel={title} />}
    {!loading&&icon&&<Icon name={icon} size={28} color={tone==='success'?colors.success:tone==='danger'?colors.danger:colors.secondary}/>}
    <Text accessibilityRole={retry ? 'alert' : 'header'} style={styles.title}>{title}</Text>
    {message && <Text style={styles.message}>{message}</Text>}{retry && <ActionButton label="Try again" onPress={retry} />}</View>;
}
const styles=StyleSheet.create({ feedback:{ alignItems:'center',padding:24,gap:12 },title:{ ...type.card,color:colors.text,textAlign:'center' },
  message:{ ...type.body,color:colors.secondary,textAlign:'center' },button:{ minHeight:48,minWidth:104,borderRadius:8,paddingHorizontal:16,paddingVertical:12,alignItems:'center',justifyContent:'center',backgroundColor:colors.primary,flexDirection:'row',gap:8 },buttonText:{ ...type.card,color:colors.surface,flexShrink:1 } });
