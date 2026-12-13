import { Pressable } from 'react-native';
import { Icon } from './Icon';
export function IconButton({ name,label,onPress }: { name:Parameters<typeof Icon>[0]['name']; label:string; onPress:() => void }) {
  return <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={{ width:48,height:48,alignItems:'center',justifyContent:'center' }}><Icon name={name} /></Pressable>;
}
