import { requireOptionalNativeModule } from 'expo';
import { Platform } from 'react-native';

export async function copyOcrText(text: string): Promise<boolean> {
  if (Platform.OS !== 'web' && !requireOptionalNativeModule('ExpoClipboard')) return false;
  const { setStringAsync } = await import('expo-clipboard');
  return setStringAsync(text, { android: { isSensitive: true } });
}
