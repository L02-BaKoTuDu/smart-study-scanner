import { Image } from 'expo-image';
import library from '../../../assets/icons/library.svg';
import folder from '../../../assets/icons/folder.svg';
import search from '../../../assets/icons/search.svg';
import back from '../../../assets/icons/arrow-left.svg';
import more from '../../../assets/icons/more.svg';
import plus from '../../../assets/icons/plus.svg';
import crop from '../../../assets/icons/crop.svg';
import rotate from '../../../assets/icons/rotate.svg';
import camera from '../../../assets/icons/camera.svg';
import settings from '../../../assets/icons/settings.svg';
import { colors } from '../theme/tokens';
const icons={ library,folder,search,back,more,plus,crop,rotate,camera,settings };
export function Icon({ name,color=colors.text,size=24 }: { name:keyof typeof icons; color?:string; size?:number }) {
  return <Image source={icons[name]} style={{ width:size,height:size }} contentFit="contain" tintColor={color} accessible={false} />;
}
