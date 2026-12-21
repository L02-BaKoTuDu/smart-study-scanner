import { useLocalSearchParams, useRouter } from 'expo-router';
import { SubjectDocumentsScreen } from '../../../../src/features/library/ui';
import { useAppBindings } from '../../../../src/bootstrap/AppBindings';
export default function SubjectDocumentsRoute() {
  const { id }=useLocalSearchParams<{ id:string }>(),{ library,images }=useAppBindings(),router=useRouter(),subjectId=typeof id==='string' ? id : '';
  // A batch can enter this tab directly from Library without a Subjects index
  // in history. The named parent action must target that index, not global back.
  return <SubjectDocumentsScreen key={subjectId} id={subjectId} queries={library.queries} subjectQueries={library.subjectQueries} commands={library.subjects} management={library.management} images={images} subscribe={library.subscribe} onAdd={()=>router.push({ pathname:'/capture',params:{ subjectId } })} onSearch={()=>router.push({ pathname:'/subjects/[id]/search',params:{ id:subjectId } })} onOpen={documentId=>router.push({ pathname:'/preview',params:{ id:documentId } })} onBack={() => router.dismissTo('/subjects')} />;
}
