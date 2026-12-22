import { LibraryScreen } from '../../src/features/library/ui';
import { useAppBindings } from '../../src/bootstrap/AppBindings';
import { useRouter } from 'expo-router';
export default function LibraryRoute() { const { library,images }=useAppBindings(),router=useRouter(); return <LibraryScreen queries={library.queries} subscribe={library.subscribe} images={images} onAdd={()=>router.push('/capture')} onOpen={id=>router.push({ pathname:'/preview',params:{ id } })} onPrivacy={()=>router.push('/privacy')}/>; }
