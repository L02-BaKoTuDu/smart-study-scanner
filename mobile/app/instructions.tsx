import { useRouter } from 'expo-router';
import { InstructionsScreen } from '../src/features/settings/ui';

export default function InstructionsRoute() {
  const router=useRouter();
  return <InstructionsScreen onBack={()=>router.back()} />;
}
