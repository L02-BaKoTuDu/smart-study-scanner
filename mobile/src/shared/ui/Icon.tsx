import { Image } from 'expo-image';
import library from '../../../assets/icons/library.svg';
import folder from '../../../assets/icons/folder.svg';
import search from '../../../assets/icons/search.svg';
import back from '../../../assets/icons/arrow-left.svg';
import { colors } from '../theme/tokens';
const icons={ library,folder,search,back };
export function Icon({ name,color=colors.text,size=24 }: { name:keyof typeof icons; color?:string; size?:number }) {
  return <Image source={icons[name]} style={{ width:size,height:size }} contentFit="contain" tintColor={color} accessible={false} />;
}
