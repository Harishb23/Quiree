import { Linking, Platform, Share } from 'react-native'
import * as Clipboard from 'expo-clipboard'

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await Clipboard.setStringAsync(text)
    return true
  } catch {
    return false
  }
}

/** Opens the phone's share sheet; copies the link when there isn't one. Returns what happened. */
export async function shareLink(url: string, title: string, text?: string): Promise<'shared' | 'copied' | 'failed'> {
  const canShare = Platform.OS !== 'web' || typeof navigator.share === 'function'
  if (canShare) {
    try {
      const message = text ? `${text}\n${url}` : url
      // iOS shows a rich preview for `url`; Android only sends `message`.
      const result = await Share.share(Platform.OS === 'ios' ? { url, message: text } : { message, title }, { dialogTitle: title, subject: title })
      return result.action === Share.dismissedAction ? 'failed' : 'shared'
    } catch {
      return 'failed'
    }
  }
  return (await copyToClipboard(url)) ? 'copied' : 'failed'
}

/** Opens a link, phone number, email or chat in the right app. Returns false when nothing can open it. */
export async function openUrl(url: string | null | undefined): Promise<boolean> {
  if (!url) return false
  try {
    await Linking.openURL(url)
    return true
  } catch {
    return false
  }
}
