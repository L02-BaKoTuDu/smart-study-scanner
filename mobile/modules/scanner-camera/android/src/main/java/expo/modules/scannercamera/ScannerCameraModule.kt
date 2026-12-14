package expo.modules.scannercamera

import android.content.Context
import android.hardware.camera2.CameraCharacteristics
import android.hardware.camera2.CameraManager
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

/** Hardware facts only. No image access, recognition, storage or telemetry. */
class ScannerCameraModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("ScannerCamera")
    AsyncFunction("hasBackFlash") {
      val context = appContext.reactContext
      if (context == null) false else try {
        val manager = context.getSystemService(Context.CAMERA_SERVICE) as CameraManager
        manager.cameraIdList.any { id ->
          val info = manager.getCameraCharacteristics(id)
          info.get(CameraCharacteristics.LENS_FACING) == CameraCharacteristics.LENS_FACING_BACK &&
            info.get(CameraCharacteristics.FLASH_INFO_AVAILABLE) == true
        }
      } catch (_: Exception) { false }
    }
  }
}
