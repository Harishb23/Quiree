package com.quiree.downloads

import android.content.ContentValues
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import androidx.annotation.RequiresApi
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.IOException

/** Puts a file of this app into the phone's Downloads folder. Expo has no function for that. */
class DownloadsModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("QuireeDownloads")

    // From Android 10 an app may add its own files to Downloads without asking for access to storage.
    Constant("available") { Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q }

    AsyncFunction("save") { source: Uri, name: String, mimeType: String ->
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.Q) throw IOException("Needs Android 10 or newer.")
      save(source, name, mimeType)
    }
  }

  @RequiresApi(Build.VERSION_CODES.Q)
  private fun save(source: Uri, name: String, mimeType: String) {
    val files = (appContext.reactContext ?: throw Exceptions.ReactContextLost()).contentResolver
    val entry = ContentValues().apply {
      put(MediaStore.MediaColumns.DISPLAY_NAME, name)
      put(MediaStore.MediaColumns.MIME_TYPE, mimeType)
      put(MediaStore.MediaColumns.RELATIVE_PATH, Environment.DIRECTORY_DOWNLOADS)
      // Other apps see the file only once it is complete.
      put(MediaStore.MediaColumns.IS_PENDING, 1)
    }
    val target = files.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, entry) ?: throw IOException("Downloads is not available.")
    try {
      val input = files.openInputStream(source) ?: throw IOException("The file could not be read.")
      val output = files.openOutputStream(target) ?: throw IOException("The file could not be written.")
      input.use { from -> output.use { to -> from.copyTo(to) } }
      files.update(target, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null)
    } catch (e: Exception) {
      files.delete(target, null, null)
      throw e
    }
  }
}
