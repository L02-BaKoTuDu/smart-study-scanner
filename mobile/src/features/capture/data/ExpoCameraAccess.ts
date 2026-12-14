import { Camera } from 'expo-camera';
import { requireNativeModule } from 'expo';
import type { CameraAccess, CameraPermission } from '../domain/CameraAccess';

function permission(value: CameraPermission): CameraPermission { return { granted: value.granted, canAskAgain: value.canAskAgain }; }
export const expoCameraAccess: CameraAccess = {
  async permission() { return permission(await Camera.getCameraPermissionsAsync()); },
  async request() { return permission(await Camera.requestCameraPermissionsAsync()); },
  async hasFlash() {
    try { return await requireNativeModule<{ hasBackFlash(): Promise<boolean> }>('ScannerCamera').hasBackFlash() === true; }
    catch { return false; }
  },
};
