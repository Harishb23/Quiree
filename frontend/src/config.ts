import { apiAddress } from './lib/apiAddress'

const api = apiAddress(import.meta.env.VITE_API_URL)

export const config = {
  appName: import.meta.env.VITE_APP_NAME || 'Quiree',
  /** Start of every API request, e.g. https://api.example.com/api (or /api on the same address). */
  apiBaseUrl: api.baseUrl,
  /** Address of the API without a path, for /uploads files. Empty when it is the website's own address. */
  apiOrigin: api.origin,
  googleClientId: import.meta.env.VITE_GOOGLE_CLIENT_ID || '',
} as const
