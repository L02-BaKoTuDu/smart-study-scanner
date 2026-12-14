export type CameraPermission = { readonly granted: boolean; readonly canAskAgain: boolean };
export interface CameraAccess {
  permission(): Promise<CameraPermission>;
  request(): Promise<CameraPermission>;
  hasFlash(): Promise<boolean>;
}
