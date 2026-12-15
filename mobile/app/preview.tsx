import { useLocalSearchParams, useRouter } from 'expo-router';
import { DocumentPreviewScreen } from '../src/features/library/ui';
import { useAppBindings } from '../src/bootstrap/AppBindings';

export default function PreviewRoute() {
  const { id }=useLocalSearchParams<{ id:string }>(),router=useRouter(),{ library,images,retryOcr,copyText }=useAppBindings();
  const documentId=typeof id==='string' ? id : '';
  return <DocumentPreviewScreen key={documentId} id={documentId} queries={library.queries} images={images} subscribe={library.subscribe} management={library.management} copyText={copyText} onRetryOcr={retryOcr} onBack={() => { if(router.canGoBack()) router.back(); else router.replace('/'); }} />;
}
