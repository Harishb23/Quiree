package com.quiree.homescreen

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import java.io.File
import java.io.IOException
import java.io.InputStream

private const val STORE = "quiree-home-widget"

/** What the widget shows. Kept on the phone, so that it can be drawn without the app running and without internet. */
internal data class WidgetContent(val code: String, val title: String, val link: String) {
  fun save(context: Context, picture: InputStream) {
    // The old picture is replaced in one go: the widget may be drawn at this very moment.
    val fresh = File(context.filesDir, "$STORE.new")
    fresh.outputStream().use { picture.copyTo(it) }
    if (!fresh.renameTo(file(context))) throw IOException("The picture could not be kept.")
    prefs(context).edit().putString("code", code).putString("title", title).putString("link", link).apply()
  }

  fun picture(context: Context): Bitmap? = BitmapFactory.decodeFile(file(context).path)

  companion object {
    private fun prefs(context: Context) = context.getSharedPreferences(STORE, Context.MODE_PRIVATE)

    private fun file(context: Context) = File(context.filesDir, "$STORE.png")

    fun load(context: Context): WidgetContent? {
      val kept = prefs(context)
      val code = kept.getString("code", null) ?: return null
      val link = kept.getString("link", null) ?: return null
      return WidgetContent(code, kept.getString("title", null).orEmpty(), link)
    }

    fun clear(context: Context) {
      prefs(context).edit().clear().apply()
      file(context).delete()
    }
  }
}
