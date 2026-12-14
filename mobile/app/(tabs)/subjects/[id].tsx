import { useLocalSearchParams, useRouter } from 'expo-router';
import { SubjectDocumentsScreen } from '../../../src/features/library/ui';
import { useAppBindings } from '../../../src/bootstrap/AppBindings';
export default function SubjectDocumentsRoute() {
  const { id }=useLocalSearchParams<{ id:string }>(),{ library,images }=useAppBindings(),router=useRouter();
  return <SubjectDocumentsScreen id={typeof id==='string' ? id : ''} queries={library.queries} subjectQueries={library.subjectQueries} commands={library.subjects} images={images} subscribe={library.subscribe} onAdd={()=>router.push({ pathname:'/capture',params:{ subjectId:typeof id==='string' ? id : '' } })} onOpen={documentId=>router.push({ pathname:'/preview',params:{ id:documentId } })} onBack={() => { if(router.canGoBack()) router.back(); else router.replace('/subjects'); }} />;
}
