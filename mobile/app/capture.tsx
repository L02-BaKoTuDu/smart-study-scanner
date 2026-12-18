import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { CaptureScreen } from '../src/features/capture/ui';
import { useAppBindings } from '../src/bootstrap/AppBindings';
import { isUuid } from '../src/core/contracts/ids';

export default function CaptureRoute() {
  const { subjectId }=useLocalSearchParams<{ subjectId?:string }>(),router=useRouter(),{ capture,library,images }=useAppBindings();
  const [resource]=useState(()=>capture.create(typeof subjectId==='string' && isUuid(subjectId) ? subjectId : null));
  const generation=useRef(0);
  useEffect(()=>{ const token=++generation.current; return ()=>{ queueMicrotask(()=>{ if(generation.current===token) void resource.dispose(); }); }; },[resource]);
  return <><Stack.Screen options={{ gestureEnabled:false }} /><CaptureScreen resource={resource} images={images} queries={library.queries} subjectQueries={library.subjectQueries} subjects={library.subjects} onBatch={()=>router.replace({ pathname:'/batch',params:typeof subjectId==='string' ? { subjectId } : {} })} onCancel={()=>{ if(router.canGoBack()) router.back(); else router.replace('/'); }} onSaved={id=>router.replace({ pathname:'/preview',params:{ id } })} /></>;
}
