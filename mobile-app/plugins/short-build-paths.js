const { withGradleProperties } = require('expo/config-plugins')

const KEY = 'expo.android.cmakeObjectPathMax'

/**
 * Windows refuses file paths over 260 characters, and the native parts of some libraries get past that when this
 * project sits a few folders deep ("ninja: error: mkdir(…): No such file or directory"). "0" keeps CMake's own limit,
 * which shortens such paths on Windows and changes nothing on Mac and Linux.
 */
module.exports = (config) =>
  withGradleProperties(config, (c) => {
    c.modResults = [...c.modResults.filter((p) => p.type !== 'property' || p.key !== KEY), { type: 'property', key: KEY, value: '0' }]
    return c
  })
