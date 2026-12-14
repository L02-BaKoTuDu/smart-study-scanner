import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import { Text, View, type StyleProp, type ImageStyle } from 'react-native';
import type { DraftImageRef, StoredImageRef } from '../../core/contracts/images';
import type { ReadableImages } from './ReadableImages';
import { colors, type } from '../theme/tokens';
export function PrivateImage({ image,reader,style,fit='cover' }: { image:StoredImageRef | DraftImageRef; reader:ReadableImages; style?:StyleProp<ImageStyle>; fit?:'cover'|'contain' }) {
  const [resolved,setResolved]=useState<{ key:string; uri:string | null } | null>(null);
  const token=`${image.key}:${image.width}:${image.height}:${image.mimeType}`;
  useEffect(() => {
    let active=true, release:(() => void) | undefined;
    void reader.lease(image).then((result) => {
      if (!active) { if (result.ok) result.value.release(); return; }
      if (result.ok) { release=result.value.release; setResolved({ key:token,uri:result.value.uri }); }
      else setResolved({ key:token,uri:null });
    }).catch(() => { if (active) setResolved({ key:token,uri:null }); });
    return () => { active=false; release?.(); };
  },[image,reader,token]);
  const uri=resolved?.key===token ? resolved.uri : undefined;
  return uri ? <Image source={{ uri }} style={style} contentFit={fit} accessible={false} recyclingKey={token} onError={() => setResolved({ key:token,uri:null })} />
    : <View style={[style,{ backgroundColor:colors.muted,alignItems:'center',justifyContent:'center' }]}>{uri===null && <Text style={{ ...type.caption,color:colors.secondary,textAlign:'center' }}>Image unavailable</Text>}</View>;
}
