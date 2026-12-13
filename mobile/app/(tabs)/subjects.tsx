import { SubjectsScreen } from '../../src/features/library/ui';
import { useAppBindings } from '../../src/bootstrap/AppBindings';
import { useRouter } from 'expo-router';
export default function SubjectsRoute() { const { library }=useAppBindings(), router=useRouter(); return <SubjectsScreen queries={library.queries} subscribe={library.subscribe} onBack={() => router.navigate('/')} />; }
