package com.quiree.homescreen

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.view.View
import android.widget.RemoteViews

/** Draws the widget. A tap opens the same code on the whole screen. */
class QrWidget : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, appWidgetIds: IntArray) {
    val views = draw(context)
    appWidgetIds.forEach { manager.updateAppWidget(it, views) }
  }

  companion object {
    /** Finds the code of whoever is signed in. */
    private const val MY_CODE = "quiree://my-qr"

    fun name(context: Context) = ComponentName(context, QrWidget::class.java)

    fun ids(context: Context): IntArray = AppWidgetManager.getInstance(context).getAppWidgetIds(name(context))

    fun redraw(context: Context) {
      if (ids(context).isNotEmpty()) AppWidgetManager.getInstance(context).updateAppWidget(name(context), draw(context))
    }

    private fun draw(context: Context): RemoteViews {
      val content = WidgetContent.load(context)
      val picture = content?.picture(context)
      return RemoteViews(context.packageName, R.layout.quiree_widget).apply {
        setViewVisibility(R.id.quiree_widget_code, if (picture == null) View.GONE else View.VISIBLE)
        setViewVisibility(R.id.quiree_widget_empty, if (picture == null) View.VISIBLE else View.GONE)
        if (picture != null) {
          setImageViewBitmap(R.id.quiree_widget_code, picture)
          setContentDescription(R.id.quiree_widget_code, context.getString(R.string.quiree_widget_described, content.title))
        }
        setOnClickPendingIntent(android.R.id.background, open(context, content?.link ?: MY_CODE))
      }
    }

    private fun open(context: Context, link: String): PendingIntent {
      val page = Intent(Intent.ACTION_VIEW, Uri.parse(link))
        .setPackage(context.packageName)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
      return PendingIntent.getActivity(context, 0, page, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
    }
  }
}
