import { useRouter } from 'expo-router';
import { SettingsScreen } from '../../src/features/settings/ui';

export default function SettingsRoute() {
  const router=useRouter();
  return <SettingsScreen onPrivacy={()=>router.push('/privacy')} onInstructions={()=>router.push('/instructions')} />;
}
