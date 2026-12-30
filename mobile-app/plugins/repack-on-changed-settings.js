const { withAppBuildGradle } = require('expo/config-plugins')

const TITLE = "// Settings and pictures belong to the app's code"

/**
 * The Android build only repacks the app's code when a code file has changed. A new server address in .env or a new
 * picture went unnoticed, and the finished app silently kept the old one. This makes the build watch those too.
 */
module.exports = (config) =>
  withAppBuildGradle(config, (c) => {
    if (!c.modResults.contents.includes(TITLE))
      c.modResults.contents += `
${TITLE} (added by plugins/repack-on-changed-settings.js).
tasks.withType(com.facebook.react.tasks.BundleHermesCTask).configureEach {
    inputs.files(fileTree(projectRoot) { include '.env*' }, fileTree("$projectRoot/assets"), fileTree("$projectRoot/src"))
    inputs.property('publicSettings', providers.environmentVariablesPrefixedBy('EXPO_PUBLIC_'))
}
`
    return c
  })
