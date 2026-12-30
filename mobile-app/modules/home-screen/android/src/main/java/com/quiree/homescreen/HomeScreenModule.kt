package com.quiree.homescreen

import android.appwidget.AppWidgetManager
import android.content.Context
import android.net.Uri
import android.os.Build
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.IOException
import kotlinx.coroutines.launch

/**
 * The app's QR code as a widget on the home screen. Expo has a widget library, too, but its Android widgets can't be
 * added with one tap from the app and don't open a page when they are tapped.
 */
class HomeScreenModule : Module() {
  private val context: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("QuireeHomeScreen")

    OnCreate {
      // Android may have cut the widget short while it was being drawn, e.g. on a phone that is low on memory.
      appContext.backgroundCoroutineScope.launch { appContext.reactContext?.let(QrWidget::redraw) }
    }

    Function("canAddWidget") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && AppWidgetManager.getInstance(context).isRequestPinAppWidgetSupported
    }

    Function("widget") {
      val shown = WidgetContent.load(context)
      mapOf("placed" to QrWidget.ids(context).size, "code" to shown?.code, "title" to shown?.title, "link" to shown?.link)
    }

    AsyncFunction("setWidget") { picture: Uri, code: String, title: String, link: String ->
      val input = context.contentResolver.openInputStream(picture) ?: throw IOException("The picture could not be read.")
      input.use { WidgetContent(code, title, link).save(context, it) }
      QrWidget.redraw(context)
    }

    AsyncFunction("addWidget") {
      Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && AppWidgetManager.getInstance(context).requestPinAppWidget(QrWidget.name(context), null, null)
    }

    Function("canAddIcon") {
      PageIcon.isPossible(context)
    }

    AsyncFunction("addIcon") { id: String, name: String, link: String, picture: Uri? ->
      PageIcon.add(context, id, name, link, picture)
    }

    AsyncFunction("clearWidget") {
      WidgetContent.clear(context)
      QrWidget.redraw(context)
    }
  }
}
