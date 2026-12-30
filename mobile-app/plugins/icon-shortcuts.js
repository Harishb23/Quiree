const { AndroidConfig, withAndroidManifest } = require('expo/config-plugins')

const NAME = 'android.app.shortcuts'

/**
 * Holding down the app's icon offers "My QR code" and "Scan a code". Expo has no setting for that. The two are described
 * in modules/home-screen (quiree_shortcuts.xml); Android looks for them at the app's main screen.
 */
module.exports = (config) =>
  withAndroidManifest(config, (c) => {
    const main = AndroidConfig.Manifest.getMainActivityOrThrow(c.modResults)
    const others = (main['meta-data'] ?? []).filter((item) => item.$['android:name'] !== NAME)
    main['meta-data'] = [...others, { $: { 'android:name': NAME, 'android:resource': '@xml/quiree_shortcuts' } }]
    return c
  })
