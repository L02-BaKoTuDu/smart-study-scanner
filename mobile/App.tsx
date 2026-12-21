import { useEffect, useState, useSyncExternalStore, type PropsWithChildren } from 'react';
import { View } from 'react-native';
import { ApplicationRuntime } from './src/bootstrap/ApplicationRuntime';
import { createApplication } from './src/bootstrap/createApplication';
import { AppBindings } from './src/bootstrap/AppBindings';
import { appMonitoring } from './src/bootstrap/monitoring';
import { Feedback } from './src/shared/ui/Feedback';
import { colors } from './src/shared/theme/tokens';
import { CandidateNotice } from './src/bootstrap/CandidateNotice';

export default function App({ children }: PropsWithChildren) {
  const [runtime]=useState(() => new ApplicationRuntime(() => createApplication(appMonitoring.telemetry)));
  const state=useSyncExternalStore(runtime.subscribe,runtime.getSnapshot,runtime.getSnapshot);
  useEffect(() => runtime.acquire(),[runtime]);
  if (state.kind==='ready') return <AppBindings.Provider value={state.graph}><View style={{flex:1}}><CandidateNotice/><View style={{flex:1}}>{children}</View></View></AppBindings.Provider>;
  return <View style={{ flex:1,justifyContent:'center',backgroundColor:colors.surface }}>
    {state.kind==='loading' ? <Feedback title="Opening your library" loading />
      : <Feedback title="Couldn't open your library" message="Your saved files are kept. Try again." retry={runtime.retry} />}
  </View>;
}
