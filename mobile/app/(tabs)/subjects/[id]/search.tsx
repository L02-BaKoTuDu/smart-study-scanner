import { useLocalSearchParams, useRouter } from 'expo-router';
import { SearchRoute } from '../../../../src/features/search/ui';
import { useAppBindings } from '../../../../src/bootstrap/AppBindings';

/** F3.2/FLOW-05: the same Search surface with an explicit Subject scope. */
export default function SubjectSearchRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { search, library, images, telemetry, monotonic } = useAppBindings();
  const router = useRouter();
  const subjectId = typeof id === 'string' ? id : '';
  const back = () => { if (router.canGoBack()) router.back(); else router.replace({ pathname: '/subjects/[id]', params: { id: subjectId } }); };
  return <SearchRoute key={subjectId} search={search.documents} subjectQueries={library.subjectQueries} subscribe={library.subscribe}
    telemetry={telemetry} monotonic={monotonic} images={images} queries={library.queries}
    initialScope={subjectId ? { kind: 'subject', id: subjectId } : { kind: 'all' }} heading="Search in subject"
    onBack={back} onOpenResult={(documentId) => router.push({ pathname: '/preview', params: { id: documentId } })} />;
}
