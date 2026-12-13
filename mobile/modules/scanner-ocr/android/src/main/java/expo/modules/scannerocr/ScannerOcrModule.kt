package expo.modules.scannerocr

import android.content.Context
import android.graphics.BitmapFactory
import android.net.Uri
import com.google.android.gms.tasks.Tasks
import com.google.mlkit.common.MlKit
import com.google.mlkit.vision.common.InputImage
import com.google.mlkit.vision.text.TextRecognition
import com.google.mlkit.vision.text.latin.TextRecognizerOptions
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Queues
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.util.concurrent.atomic.AtomicBoolean

class ScannerOcrModule : Module() {
  private val running = AtomicBoolean(false)

  companion object {
    private val initializationLock = Any()
    private var initialized = false
    private fun initialize(context: Context) = synchronized(initializationLock) {
      if (!initialized) {
        MlKit.initialize(context)
        initialized = true
      }
    }
  }

  override fun definition() = ModuleDefinition {
    Name("ScannerOcr")
    AsyncFunction("recognize") { input: String ->
      if (!running.compareAndSet(false, true)) throw CodedException("Unavailable", "Recognizer busy", null)
      try {
        val context = appContext.reactContext ?: throw CodedException("Unavailable", "Recognizer unavailable", null)
        val uri = Uri.parse(input)
        if (uri.scheme != "file" || uri.query != null || uri.fragment != null || uri.authority?.isNotEmpty() == true) {
          throw CodedException("UnsupportedInput", "Unsupported image", null)
        }
        val file = File(uri.path ?: "").canonicalFile
        if (!file.path.startsWith(context.filesDir.canonicalPath + File.separator) || !file.isFile || file.length() !in 1..(64L * 1024 * 1024)) {
          throw CodedException("UnsupportedInput", "Unsupported image", null)
        }
        val bounds = BitmapFactory.Options().apply { inJustDecodeBounds = true }
        BitmapFactory.decodeFile(file.path, bounds)
        if (bounds.outWidth <= 0 || bounds.outHeight <= 0 || bounds.outWidth.toLong() * bounds.outHeight > 16_000_000L) {
          throw CodedException("UnsupportedInput", "Unsupported image", null)
        }
        initialize(context)
        val recognizer = TextRecognition.getClient(TextRecognizerOptions.DEFAULT_OPTIONS)
        try {
          val image = InputImage.fromFilePath(context, Uri.fromFile(file))
          Tasks.await(recognizer.process(image)).text
        } finally { recognizer.close() }
      } catch (error: CodedException) {
        throw error
      } catch (_: Exception) {
        // Neither native paths/causes nor recognized content enter error payloads.
        throw CodedException("RecognitionFailed", "Recognition failed", null)
      } finally { running.set(false) }
    }.runOnQueue(Queues.DEFAULT)
  }
}
