import { useEffect, useRef, useState } from 'react';
import { AppState, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { CameraView } from 'expo-camera';
import type { CameraAccess, CameraPermission } from '../domain/CameraAccess';
import { ActionButton, Feedback } from '../../../shared/ui/Feedback';
import { colors, type } from '../../../shared/theme/tokens';
import { cameraPictureSize } from './cameraPictureSize';

/** Native view binding only; permission/capability facts come from explicit ports. */
export function CameraPanel({ access, busy, onCapture, onGallery }: { access: CameraAccess; busy: boolean; onCapture: (take: () => Promise<string | null>) => Promise<void>; onGallery: () => void }) {
  const [permission,setPermission]=useState<CameraPermission | null>(null),[ready,setReady]=useState(false),[error,setError]=useState(false),[hasFlash,setHasFlash]=useState(false),[flash,setFlash]=useState(false),[active,setActive]=useState(AppState.currentState==='active'),[requesting,setRequesting]=useState(false);
  const camera=useRef<CameraView>(null),taking=useRef(false);
  const [pictureSize,setPictureSize]=useState<string>();
  const mounted=useRef(true),configuring=useRef(false);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  async function cameraReady() {
    if(configuring.current) return;
    configuring.current=true;
    try {
      const sizes=await camera.current?.getAvailablePictureSizesAsync();
      if(!mounted.current) return;
      const selected=cameraPictureSize(sizes ?? []);
      if(!selected) { setError(true);setReady(false);return; }
      setPictureSize(selected);setReady(true);
    } catch { if(mounted.current) {setError(true);setReady(false);} }
    finally {configuring.current=false;}
  }
  useEffect(() => {
    let alive=true;
    const refresh=async () => { try { const p=await access.permission(); if(alive) setPermission(p); if(p.granted) { const supported=await access.hasFlash(); if(alive) setHasFlash(supported); } } catch { if(alive) setError(true); } };
    void refresh(); const subscription=AppState.addEventListener('change',state=>{ setActive(state==='active'); if(state==='active') { setReady(false); void refresh(); } });
    return () => { alive=false; subscription.remove(); };
  },[access]);
  async function request() { if(requesting) return; setRequesting(true); try { const p=await access.request(); setPermission(p); if(p.granted) setHasFlash(await access.hasFlash()); } catch { setError(true); } finally { setRequesting(false); } }
  async function capture() {
    if(!ready || taking.current || busy) return;
    taking.current=true;
    try { await onCapture(async () => {
      const result=await camera.current?.takePictureAsync({ quality:1,skipProcessing:false,exif:false });
      return result?.uri ?? null;
    }); } catch { setError(true); } finally { taking.current=false; }
  }
  return <View style={s.container}>
    {!permission ? <Feedback title={error ? 'Camera unavailable' : 'Checking camera permission'} loading={!error} /> : !permission.granted ? <View style={s.permission}><Text style={s.body}>Camera access is needed only to take a photo. You can choose an existing photo instead.</Text><ActionButton label={permission.canAskAgain ? 'Allow camera' : 'Open app settings'} disabled={requesting || busy} onPress={() => { if(permission.canAskAgain) void request(); else void Linking.openSettings().catch(()=>setError(true)); }} /></View>
      : active ? <View style={s.viewfinder}><CameraView ref={camera} style={StyleSheet.absoluteFill} facing="back" mode="picture" flash={hasFlash && flash ? 'on' : 'off'} pictureSize={pictureSize} onCameraReady={()=>{void cameraReady();}} onMountError={()=>{ setError(true); setReady(false); }} /><View pointerEvents="none" style={s.guide} /><Text pointerEvents="none" style={s.hint}>Keep the page inside the guide · Hold steady</Text></View> : <Feedback title="Camera paused" />}
    {error && <Text accessibilityRole="alert" style={s.error}>Camera unavailable. Try again or choose a photo.</Text>}
    <View style={s.tools}><Pressable accessibilityRole="button" accessibilityLabel={hasFlash ? `Flash ${flash ? 'on' : 'off'}` : 'Flash unavailable'} accessibilityState={{ disabled:!hasFlash || busy }} disabled={!hasFlash || busy} onPress={()=>setFlash(value=>!value)} style={[s.secondary,{ opacity:hasFlash ? 1 : 0.5 }]}><Text style={s.label}>{hasFlash ? `Flash ${flash ? 'on' : 'off'}` : 'Flash unavailable'}</Text></Pressable><Pressable accessibilityRole="button" accessibilityLabel="Choose photo instead" disabled={busy} onPress={onGallery} style={s.secondary}><Text style={s.label}>Gallery</Text></Pressable></View>
    {permission?.granted && <ActionButton label={busy ? 'Preparing image…' : 'Capture image'} disabled={busy || !ready || !active} onPress={()=>{ void capture(); }} />}
  </View>;
}
const s=StyleSheet.create({ container:{ flex:1,padding:16,gap:16 },viewfinder:{ flex:1,minHeight:160,borderRadius:12,overflow:'hidden',backgroundColor:colors.viewer,justifyContent:'flex-end' },guide:{ position:'absolute',top:'8%',left:'8%',right:'8%',bottom:'12%',borderWidth:2,borderColor:'white',borderRadius:8 },hint:{ ...type.caption,color:'white',padding:12,textAlign:'center',backgroundColor:'#00000066' },tools:{ flexDirection:'row',gap:8 },secondary:{ flex:1,minHeight:48,borderWidth:1,borderColor:colors.border,borderRadius:8,padding:12,alignItems:'center',justifyContent:'center' },label:{ ...type.card,color:colors.text },body:{ ...type.body,color:colors.text },permission:{ flex:1,justifyContent:'center',gap:16 },error:{ ...type.body,color:colors.danger } });
