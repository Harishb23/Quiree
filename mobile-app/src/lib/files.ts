import { Platform } from 'react-native'
import { File, Directory, Paths } from 'expo-file-system'
import * as MediaLibrary from 'expo-media-library'
import * as Sharing from 'expo-sharing'
import * as Print from 'expo-print'
import { api, remoteUrl, type RemoteFile } from '@/api/client'
import { tokenStorage } from '@/lib/tokenStorage'
import phoneDownloads from '../../modules/downloads'

const web = Platform.OS === 'web'

/** Folder for things the user downloads; the phone clears it when it needs space. */
function downloads(): Directory {
  const dir = new Directory(Paths.cache, 'downloads')
  if (!dir.exists) dir.create({ intermediates: true, idempotent: true })
  return dir
}

const safeName = (name: string) => name.replace(/[^\w.-]+/g, '-').replace(/^-+|-+$/g, '') || 'file'

function browserDownload(href: string, fileName: string) {
  const a = document.createElement('a')
  a.href = href
  a.download = fileName
  document.body.appendChild(a)
  a.click()
  a.remove()
}

/** Downloads an API file with the user's token and returns its local address. */
export async function download(file: RemoteFile, fileName: string): Promise<string> {
  if (web) {
    const res = await api.get<Blob>(file.path, { params: file.params, paramsSerializer: { indexes: null }, responseType: 'blob' })
    return URL.createObjectURL(res.data)
  }
  const target = new File(downloads(), safeName(fileName))
  if (target.exists) target.delete()
  const token = tokenStorage.get()
  const saved = await File.downloadFileAsync(remoteUrl(file), target, { headers: token ? { Authorization: `Bearer ${token}` } : {}, idempotent: true })
  return saved.uri
}

/** Copies a temporary file (e.g. a captured QR card) under a readable name so it is shared with that name. */
export function named(uri: string, fileName: string): string {
  if (web) return uri
  const target = new File(downloads(), safeName(fileName))
  if (target.exists) target.delete()
  new File(uri).copySync(target)
  return target.uri
}

const MIME: Record<string, { mimeType: string; UTI?: string }> = {
  png: { mimeType: 'image/png', UTI: 'public.png' },
  svg: { mimeType: 'image/svg+xml', UTI: 'public.svg-image' },
  zip: { mimeType: 'application/zip', UTI: 'public.zip-archive' },
  vcf: { mimeType: 'text/vcard', UTI: 'public.vcard' },
  pdf: { mimeType: 'application/pdf', UTI: 'com.adobe.pdf' },
}

/** Opens the phone's share sheet for a local file (WhatsApp, Files, Drive, email …). */
export async function shareFile(uri: string, fileName: string): Promise<void> {
  if (web) return browserDownload(uri, fileName)
  if (!(await Sharing.isAvailableAsync())) throw new Error('Sharing isn’t available on this device.')
  await Sharing.shareAsync(uri, { ...(MIME[fileName.split('.').pop() ?? ''] ?? {}), dialogTitle: fileName })
}

/** The iPhone's share sheet has "Save to Files". Android's has nothing like it, so there the app offers Downloads itself. */
export const canSaveToDownloads = !!phoneDownloads?.available

export async function saveToDownloads(uri: string, fileName: string): Promise<void> {
  await phoneDownloads!.save(uri, fileName, MIME[fileName.split('.').pop() ?? '']?.mimeType ?? 'application/octet-stream')
}

/** Saves a picture to the phone's gallery. Returns false when the user declined access. */
export async function saveToGallery(uri: string, fileName: string): Promise<boolean> {
  if (web) {
    browserDownload(uri, fileName)
    return true
  }
  const permission = await MediaLibrary.requestPermissionsAsync(true, ['photo'])
  if (!permission.granted) return false
  await MediaLibrary.Asset.create(uri)
  return true
}

const escapeHtml = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** Prints a picture centred on the page with an optional caption. */
export async function printImage(uri: string, caption?: string): Promise<void> {
  const src = web ? uri : `data:image/png;base64,${await new File(uri).base64()}`
  await printHtml(
    `<div style="display:flex;flex-direction:column;align-items:center;gap:18px;padding:24px 0">
      <img src="${src}" style="width:78%;max-width:520px" />
      ${caption ? `<p style="margin:0;font-size:15px;color:#71677d">${escapeHtml(caption)}</p>` : ''}
    </div>`,
  )
}

/** Prints already-escaped markup (receipts, QR sheets) through the phone's print dialog. */
export async function printHtml(body: string): Promise<void> {
  await Print.printAsync({
    html: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
      <style>body{font-family:Inter,-apple-system,Roboto,sans-serif;color:#30243d;margin:32px}</style></head><body>${body}</body></html>`,
  })
}

export { escapeHtml }
