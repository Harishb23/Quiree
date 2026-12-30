import { useState } from 'react'
import { getErrorMessage } from '@/api/client'
import { Download, Share2 } from '@/components/ui/icons'
import { useUi } from '@/context/UiContext'
import { canSaveToDownloads, saveToDownloads, saveToGallery, shareFile } from '@/lib/files'

/** Runs one "save / share / print" action at a time and reports how it went. */
export function usePictures() {
  const ui = useUi()
  const [busy, setBusy] = useState<string | null>(null)

  async function run(id: string, action: () => Promise<unknown>) {
    setBusy(id)
    try {
      await action()
    } catch (e) {
      ui.toast.error(getErrorMessage(e, 'That didn’t work. Please try again.'))
    } finally {
      setBusy(null)
    }
  }

  async function keep(uri: string, name: string) {
    if (await saveToGallery(uri, name)) ui.toast.success('Saved to your photos.')
    else ui.toast.error('Allow access to photos to save the picture.')
  }

  /** Hands over a file that doesn't belong in the gallery, such as a ZIP or a vector file. */
  async function give(uri: string, name: string) {
    if (!canSaveToDownloads) return shareFile(uri, name)
    const how = await ui.choose({
      title: name,
      choices: [
        { value: 'save', label: 'Save to this phone', hint: 'In your Downloads folder', icon: Download },
        { value: 'share', label: 'Share', hint: 'WhatsApp, email, Drive and more', icon: Share2 },
      ],
    })
    if (how === 'share') await shareFile(uri, name)
    if (how === 'save') {
      await saveToDownloads(uri, name)
      ui.toast.success('Saved to your Downloads folder.')
    }
  }

  /** Button props for action `id`. */
  const state = (id: string) => ({ loading: busy === id, disabled: !!busy && busy !== id })
  return { busy, run, keep, give, state }
}
