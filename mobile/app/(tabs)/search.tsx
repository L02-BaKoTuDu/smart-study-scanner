import { useRouter } from 'expo-router';
import { SearchRoute } from '../../src/features/search/ui';
import { useAppBindings } from '../../src/bootstrap/AppBindings';

export default function SearchTabRoute() {
  const { search, library, images, telemetry, monotonic } = useAppBindings();
  const router = useRouter();
  return <SearchRoute search={search.documents} subjectQueries={library.subjectQueries} subscribe={library.subscribe}
    telemetry={telemetry} monotonic={monotonic} images={images} queries={library.queries}
    onOpenResult={(id) => router.push({ pathname: '/preview', params: { id } })} />;
}
