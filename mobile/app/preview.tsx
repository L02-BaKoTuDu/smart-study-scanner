import { useLocalSearchParams, useRouter } from 'expo-router';
import { DocumentPreviewScreen } from '../src/features/library/ui';
import { useAppBindings } from '../src/bootstrap/AppBindings';

export default function PreviewRoute() {
  const { id }=useLocalSearchParams<{ id:string }>(),router=useRouter(),{ library,images }=useAppBindings();
  return <DocumentPreviewScreen id={typeof id==='string' ? id : ''} queries={library.queries} images={images} subscribe={library.subscribe} onBack={() => { if(router.canGoBack()) router.back(); else router.replace('/'); }} />;
}
