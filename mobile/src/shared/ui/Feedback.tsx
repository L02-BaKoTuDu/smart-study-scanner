import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, type } from '../theme/tokens';
export function ActionButton({ label,onPress,disabled=false }: { label:string; onPress:() => void; disabled?:boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
    style={({ pressed }) => [styles.button,{ opacity:disabled ? 0.4 : pressed ? 0.75 : 1 }]}><Text style={styles.buttonText}>{label}</Text></Pressable>;
}
export function Feedback({ title,message,loading=false,retry }: { title:string; message?:string; loading?:boolean; retry?:() => void }) {
  return <View style={styles.feedback}>{loading && <ActivityIndicator color={colors.primary} accessibilityLabel={title} />}
    <Text accessibilityRole={retry ? 'alert' : 'header'} style={styles.title}>{title}</Text>
    {message && <Text style={styles.message}>{message}</Text>}{retry && <ActionButton label="Try again" onPress={retry} />}</View>;
}
const styles=StyleSheet.create({ feedback:{ alignItems:'center',padding:24,gap:12 },title:{ ...type.card,color:colors.text,textAlign:'center' },
  message:{ ...type.body,color:colors.secondary,textAlign:'center' },button:{ minHeight:48,minWidth:104,borderRadius:8,paddingHorizontal:16,paddingVertical:12,alignItems:'center',justifyContent:'center',backgroundColor:colors.primary },buttonText:{ ...type.card,color:colors.surface } });
