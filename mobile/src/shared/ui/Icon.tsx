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
import calendar from '../../../assets/icons/calendar.svg';
import check from '../../../assets/icons/check-circle.svg';
import warning from '../../../assets/icons/alert-triangle.svg';
import file from '../../../assets/icons/file-text.svg';
import empty from '../../../assets/icons/image-empty.svg';
import clock from '../../../assets/icons/clock.svg';
import copy from '../../../assets/icons/copy.svg';
import zoom from '../../../assets/icons/zoom-in.svg';
import edit from '../../../assets/icons/edit.svg';
import { colors } from '../theme/tokens';
const icons={ library,folder,search,back,more,plus,crop,rotate,camera,settings,calendar,check,warning,file,empty,clock,copy,zoom,edit };
export type IconName=keyof typeof icons;
export function Icon({ name,color=colors.text,size=24 }: { name:keyof typeof icons; color?:string; size?:number }) {
  return <Image source={icons[name]} style={{ width:size,height:size }} contentFit="contain" tintColor={color} accessible={false} />;
}
