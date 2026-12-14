import { useRef, useState } from 'react';
import { PanResponder, StyleSheet, Text, TextInput, View } from 'react-native';
import type { DraftImageRef } from '../../../core/contracts/images';
import type { CropRect } from '../domain/CaptureMedia';
import { PrivateImage } from '../../../shared/ui/PrivateImage';
import type { ReadableImages } from '../../../shared/ui/ReadableImages';
import { ActionButton } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';

type PercentRect={ left:string; top:string; width:string; height:string };
/** Drag on the contained photo or enter percentages; output is actual image pixels. */
export function CropEditor({ image, images, busy, onDone }: { image: DraftImageRef; images: ReadableImages; busy: boolean; onDone: (rect: CropRect) => void }) {
  const [bounds,setBounds]=useState({ width:0,height:0 }),[availableWidth,setAvailableWidth]=useState(0),[percent,setPercent]=useState<PercentRect>({ left:'0',top:'0',width:'100',height:'100' });
  const layout=useRef(bounds); layout.current=bounds;
  const origin=useRef({ x:0,y:0 });
  const setFromPoints=(x:number,y:number) => {
    const b=layout.current,xx=Math.max(0,Math.min(b.width,x)),yy=Math.max(0,Math.min(b.height,y));
    if(b.width<=0 || b.height<=0) return;
    setPercent({ left:(Math.min(origin.current.x,xx)/b.width*100).toFixed(1),top:(Math.min(origin.current.y,yy)/b.height*100).toFixed(1),width:(Math.abs(xx-origin.current.x)/b.width*100).toFixed(1),height:(Math.abs(yy-origin.current.y)/b.height*100).toFixed(1) });
  };
  const responder=PanResponder.create({ onStartShouldSetPanResponder:()=>!busy,onMoveShouldSetPanResponder:()=>!busy,
    onPanResponderGrant:event=>{ origin.current={ x:event.nativeEvent.locationX,y:event.nativeEvent.locationY }; },
    onPanResponderMove:(_event,gesture)=>setFromPoints(origin.current.x+gesture.dx,origin.current.y+gesture.dy),
  });
  const values={ left:Number(percent.left),top:Number(percent.top),width:Number(percent.width),height:Number(percent.height) };
  const valid=Object.values(percent).every(value=>value.trim()!=='' && Number.isFinite(Number(value))) && values.left>=0 && values.top>=0 && values.width>0 && values.height>0 && values.left+values.width<=100.01 && values.top+values.height<=100.01;
  const rect={ originX:Math.floor(values.left*image.width/100),originY:Math.floor(values.top*image.height/100),width:Math.floor(values.width*image.width/100),height:Math.floor(values.height*image.height/100) };
  rect.width=Math.min(rect.width,image.width-rect.originX); rect.height=Math.min(rect.height,image.height-rect.originY);
  const displayedWidth=Math.min(availableWidth,320*image.width/image.height);
  return <View style={s.container}><Text style={s.caption}>Drag a rectangle on the image, or adjust the crop percentages.</Text><View style={{ width:'100%',alignItems:'center' }} onLayout={event=>setAvailableWidth(event.nativeEvent.layout.width)}><View style={{ width:displayedWidth,height:displayedWidth*image.height/image.width }} onLayout={event=>setBounds(event.nativeEvent.layout)} {...responder.panHandlers}><PrivateImage image={image} reader={images} fit="contain" style={{ width:'100%',height:'100%' }} />{valid && <View pointerEvents="none" style={{ position:'absolute',left:bounds.width*values.left/100,top:bounds.height*values.top/100,width:bounds.width*values.width/100,height:bounds.height*values.height/100,borderWidth:2,borderColor:'#60a5fa',backgroundColor:'#ffffff22' }} />}</View></View>
    <View style={s.fields}>{(['left','top','width','height'] as const).map(key=><View key={key} style={s.field}><Text style={s.caption}>{key} %</Text><TextInput accessibilityLabel={`Crop ${key} percent`} keyboardType="decimal-pad" editable={!busy} value={percent[key]} onChangeText={value=>setPercent(previous=>({ ...previous,[key]:value }))} style={s.input} /></View>)}</View>
    <ActionButton label={busy ? 'Applying crop…' : 'Apply crop'} disabled={busy || !valid || rect.width<1 || rect.height<1} onPress={()=>onDone(rect)} />
  </View>;
}
const s=StyleSheet.create({ container:{ padding:16,gap:16 },caption:{ ...type.caption,color:colors.secondary },fields:{ flexDirection:'row',flexWrap:'wrap',gap:12 },field:{ minWidth:100,flex:1,gap:4 },input:{ minHeight:48,borderWidth:1,borderColor:colors.border,borderRadius:8,padding:12,color:colors.text,...type.body } });
