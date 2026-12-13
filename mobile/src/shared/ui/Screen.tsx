import type { PropsWithChildren } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors } from '../theme/tokens';
export function Screen({ children }: PropsWithChildren) {
  return <SafeAreaView edges={['top','left','right']} style={{ flex:1,backgroundColor:colors.surface }}>{children}</SafeAreaView>;
}
