import { create, isAxiosError, type AxiosError, type AxiosProgressEvent, type AxiosRequestConfig } from 'axios'
import { Platform } from 'react-native'
import { config } from '@/config'
import { connection } from '@/lib/connection'
import { tokenStorage } from '@/lib/tokenStorage'
import { userAgent } from '@/lib/userAgent'
import { appWords } from '@/lib/words'

export const api = create({ baseURL: config.apiBaseUrl, timeout: 30000, headers: userAgent ? { 'User-Agent': userAgent } : {} })

api.interceptors.request.use((request) => {
  const token = tokenStorage.get()
  if (token) request.headers.Authorization = `Bearer ${token}`
  return request
})

/** Listeners notified when the API rejects our token (expired / revoked). */
const unauthorizedListeners = new Set<() => void>()
export const onUnauthorized = (listener: () => void) => {
  unauthorizedListeners.add(listener)
  return () => {
    unauthorizedListeners.delete(listener)
  }
}

api.interceptors.response.use(
  (response) => {
    // A web page instead of data: the site does that for addresses it doesn't know, public Wi-Fi for its sign-in page.
    if (String(response.headers['content-type'] ?? '').includes('text/html')) throw new Error('The server sent an unexpected answer. Check your connection and try again.')
    connection.report(true)
    return response
  },
  (error: AxiosError) => {
    if (error.code !== 'ERR_CANCELED') connection.report(!!error.response)
    // A late "no" to an earlier sign-in must not end the one that is running now.
    const token = tokenStorage.get()
    if (error.response?.status === 401 && token && error.config?.headers.Authorization === `Bearer ${token}`) {
      tokenStorage.clear()
      unauthorizedListeners.forEach((l) => l())
    }
    return Promise.reject(error)
  },
)

interface ProblemDetails {
  title?: string
  detail?: string
  errors?: Record<string, string[]>
}

/** Turns API / network errors into a user-facing message. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (isAxiosError(error)) {
    if (!error.response) return 'Unable to reach the server. Check your connection and try again.'
    if (error.response.status === 429) return 'Too many attempts. Please wait a moment and try again.'
    const data = error.response.data as ProblemDetails | undefined
    if (data?.errors) {
      const first = Object.values(data.errors).flat()[0]
      if (first) return appWords(first)
    }
    return appWords(data?.detail || data?.title || fallback)
  }
  // Only the app's own messages are meant for people. Errors with a code come from the phone ("Call to function … rejected").
  if (error instanceof Error && error.name === 'Error' && !('code' in error) && error.message) return error.message
  return fallback
}

/** Field-level validation errors keyed by camelCase field name. */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!isAxiosError(error)) return {}
  const data = error.response?.data as ProblemDetails | undefined
  if (!data?.errors) return {}
  return Object.fromEntries(
    Object.entries(data.errors).map(([key, messages]) => [key.charAt(0).toLowerCase() + key.slice(1), messages[0]!]),
  )
}

/** The server couldn't be reached, as opposed to saying no. */
export const isOffline = (error: unknown): boolean => isAxiosError(error) && !error.response

export const errorStatus = (error: unknown): number | undefined => (isAxiosError(error) ? error.response?.status : undefined)

/** A file the API returns (QR image, ZIP …). lib/files downloads it with the signed-in user's token. */
export interface RemoteFile {
  path: string
  params?: Record<string, string | number | string[]>
}

export function remoteUrl({ path, params }: RemoteFile): string {
  const query = Object.entries(params ?? {}).flatMap(([k, v]) => (Array.isArray(v) ? v : [v]).map((x) => `${k}=${encodeURIComponent(String(x))}`))
  return `${config.apiBaseUrl}${path}${query.length ? `?${query.join('&')}` : ''}`
}

/** A picture on the phone, ready to upload. */
export interface UploadFile {
  uri: string
  name: string
  type: string
}

/** Upload progress callback: receives 0–100. */
export type ProgressFn = (percent: number) => void

export async function uploadForm(field: string, files: UploadFile | UploadFile[], extra?: Record<string, string>): Promise<FormData> {
  const form = new FormData()
  for (const f of Array.isArray(files) ? files : [files]) {
    if (Platform.OS === 'web') form.append(field, await (await fetch(f.uri)).blob(), f.name)
    // React Native reads the file from this descriptor itself and streams it.
    else form.append(field, { uri: f.uri, name: f.name, type: f.type } as unknown as Blob)
  }
  if (extra) for (const [k, v] of Object.entries(extra)) form.append(k, v)
  return form
}

export function uploadConfig(onProgress?: ProgressFn, extra?: AxiosRequestConfig): AxiosRequestConfig {
  return {
    ...extra,
    timeout: 120000,
    // The browser writes this header itself (with the boundary); phones need it stated.
    ...(Platform.OS === 'web' ? {} : { headers: { 'Content-Type': 'multipart/form-data' } }),
    ...(onProgress
      ? {
          onUploadProgress: (e: AxiosProgressEvent) => {
            if (e.total) onProgress(Math.min(100, Math.round((e.loaded / e.total) * 100)))
          },
        }
      : {}),
  }
}
