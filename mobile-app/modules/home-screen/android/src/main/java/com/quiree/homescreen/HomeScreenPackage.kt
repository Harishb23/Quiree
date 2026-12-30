package com.quiree.homescreen

import android.app.Activity
import android.content.Context
import android.content.Intent
import expo.modules.core.interfaces.Package
import expo.modules.core.interfaces.ReactActivityLifecycleListener

/** Expo finds this class by its name. */
class HomeScreenPackage : Package {
  override fun createReactActivityLifecycleListeners(activityContext: Context): List<ReactActivityLifecycleListener> =
    listOfNotNull((activityContext as? Activity)?.let(::KeepLatestLink))
}

/**
 * Android ends apps that wait in the background, but keeps their last page in mind. A tap on the widget then brings that
 * page back and hands over the link right afterwards, when nobody in the app listens yet. React Native asks later on
 * which link the page was opened with, so the newest one has to stand there.
 */
private class KeepLatestLink(private val activity: Activity) : ReactActivityLifecycleListener {
  override fun onNewIntent(intent: Intent?): Boolean {
    if (intent != null) activity.intent = intent
    return false
  }
}
