package com.quiree.homescreen

import android.content.Context
import android.content.Intent
import android.content.pm.ShortcutInfo
import android.content.pm.ShortcutManager
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.Paint
import android.graphics.Rect
import android.graphics.drawable.Icon
import android.net.Uri
import android.os.Build

/** Somebody's page as an icon of its own on the home screen. */
internal object PageIcon {
  /** Android cuts the icon out of the middle two thirds of the picture. */
  private const val SIZE = 432

  private fun manager(context: Context) = context.getSystemService(ShortcutManager::class.java)

  fun isPossible(context: Context) =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && manager(context)?.isRequestPinShortcutSupported == true

  fun add(context: Context, id: String, name: String, link: String, picture: Uri?): Boolean {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || !isPossible(context)) return false
    val page = Intent(Intent.ACTION_VIEW, Uri.parse(link))
      .setPackage(context.packageName)
      .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
    val drawn = picture?.let { read(context, it) }
    val icon = if (drawn != null) Icon.createWithAdaptiveBitmap(drawn) else Icon.createWithResource(context, context.applicationInfo.icon)
    val shortcut = ShortcutInfo.Builder(context, "page:$id")
      .setShortLabel(name.ifBlank { "Quiree" })
      .setIcon(icon)
      .setIntent(page)
      .build()
    return manager(context).requestPinShortcut(shortcut, null)
  }

  /** The middle of the picture on white; null when it can't be read. */
  private fun read(context: Context, picture: Uri): Bitmap? {
    val open = { context.contentResolver.openInputStream(picture) }
    return try {
      val size = BitmapFactory.Options().apply { inJustDecodeBounds = true }
      open()?.use { BitmapFactory.decodeStream(it, null, size) }
      val sample = maxOf(1, minOf(size.outWidth, size.outHeight) / SIZE)
      val source = open()?.use { BitmapFactory.decodeStream(it, null, BitmapFactory.Options().apply { inSampleSize = sample }) } ?: return null
      val side = minOf(source.width, source.height)
      val left = (source.width - side) / 2
      val top = (source.height - side) / 2
      val edge = SIZE / 6
      Bitmap.createBitmap(SIZE, SIZE, Bitmap.Config.ARGB_8888).also {
        val canvas = Canvas(it)
        canvas.drawColor(Color.WHITE)
        canvas.drawBitmap(source, Rect(left, top, left + side, top + side), Rect(edge, edge, SIZE - edge, SIZE - edge), Paint(Paint.FILTER_BITMAP_FLAG))
      }
    } catch (e: Exception) {
      null
    }
  }
}
