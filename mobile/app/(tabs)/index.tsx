import { LibraryScreen } from '../../src/features/library/ui';
import { useAppBindings } from '../../src/bootstrap/AppBindings';
export default function LibraryRoute() { const { library }=useAppBindings(); return <LibraryScreen queries={library.queries} subscribe={library.subscribe} />; }
