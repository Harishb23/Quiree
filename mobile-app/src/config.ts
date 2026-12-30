const origin = (process.env.EXPO_PUBLIC_API_ORIGIN || 'https://quiree.runasp.net').replace(/\/+$/, '')

export const config = {
  appName: 'Quiree',
  /** Links that start with it open the app (as set in app.json). */
  scheme: 'quiree',
  /** Address of the Quiree website; the API and uploaded images live under it. */
  origin,
  apiBaseUrl: `${origin}/api`,
  /** Buying and renewing plans inside the app. Set EXPO_PUBLIC_PAYMENTS=off to hide it. */
  paymentsEnabled: process.env.EXPO_PUBLIC_PAYMENTS !== 'off',
} as const
