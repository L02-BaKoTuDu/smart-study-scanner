import { SubjectsScreen } from '../../../src/features/library/ui';
import { useAppBindings } from '../../../src/bootstrap/AppBindings';
import { useRouter } from 'expo-router';
export default function SubjectsRoute() {
  const { library }=useAppBindings(),router=useRouter();
  return <SubjectsScreen queries={library.queries} commands={library.subjects} subjectQueries={library.subjectQueries} subscribe={library.subscribe} onCatalog={()=>router.push('/catalog')} onBack={() => router.navigate('/')} onOpen={id => router.push({ pathname:'/subjects/[id]',params:{ id } })} />;
}
