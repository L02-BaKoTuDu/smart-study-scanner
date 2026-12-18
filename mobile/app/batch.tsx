import { useCallback } from 'react';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { Stack } from 'expo-router/stack';
import { BatchScreen } from '../src/features/capture/ui';
import { useAppBindings } from '../src/bootstrap/AppBindings';
import { isUuid } from '../src/core/contracts/ids';

export default function BatchRoute() {
  const router = useRouter();
  const { subjectId } = useLocalSearchParams<{ subjectId?: string }>();
  const origin = isUuid(subjectId) ? subjectId : null;
  const { capture, library, images } = useAppBindings();
  const batch = capture.batch;
  const open = useCallback(() => { void batch.open(origin); }, [batch, origin]);
  useFocusEffect(open);

  function close() { if (router.canGoBack()) router.back(); else router.replace('/'); }

  return <>
    <Stack.Screen options={{ gestureEnabled: false }} />
    <BatchScreen batch={batch} images={images} queries={library.queries} subjectQueries={library.subjectQueries}
      subjects={library.subjects} subscribe={library.subscribe} onReload={open} onClose={close}
      onDone={selected => {
        if (typeof subjectId === 'string' && (selected ?? 'uncategorized') === subjectId && router.canGoBack()) router.back();
        else router.dismissTo({ pathname: '/subjects/[id]', params: { id: selected ?? 'uncategorized' } });
      }}
      onOpen={id => router.push({ pathname: '/preview', params: { id } })} />
  </>;
}
