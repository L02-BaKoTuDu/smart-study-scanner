import { Pressable } from 'react-native';
import { Icon } from './Icon';
export function IconButton({ name,label,onPress,disabled=false }: { name:Parameters<typeof Icon>[0]['name']; label:string; onPress:() => void; disabled?:boolean }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }} disabled={disabled} onPress={onPress} style={{ width:48,height:48,alignItems:'center',justifyContent:'center',opacity:disabled ? 0.4 : 1 }}><Icon name={name} /></Pressable>;
}
