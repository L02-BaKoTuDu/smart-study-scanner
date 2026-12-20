import {useRouter} from 'expo-router';
import {CatalogScreen} from '../src/features/remote-catalog/ui';
import {useAppBindings} from '../src/bootstrap/AppBindings';
export default function CatalogRoute(){
  const {catalog}=useAppBindings(),router=useRouter();
  return <CatalogScreen {...catalog} onBack={()=>{if(router.canGoBack())router.back();else router.replace('/subjects');}}/>;
}
