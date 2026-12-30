const { defineConfig } = require('eslint/config')
const expo = require('eslint-config-expo/flat')

module.exports = defineConfig([
  expo,
  { ignores: ['dist/*', '.expo/*', 'android/*', 'ios/*'] },
  {
    rules: {
      // Curly quotes and apostrophes are written as text throughout the app.
      'react/no-unescaped-entities': 'off',
    },
  },
])
