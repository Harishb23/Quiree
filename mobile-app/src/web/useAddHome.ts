import { File, Paths } from 'expo-file-system'
import homeScreen from '../../modules/home-screen'
import { useUi } from '@/context/UiContext'
import { assetUrl } from '@/lib/url'

/** The picture on the icon. Without one the icon is Quiree's own. */
async function pictureOf(url: string | null, id: string): Promise<string | null> {
  const from = assetUrl(url)
  if (!from) return null
  try {
    const file = new File(Paths.cache, `home-${id.replace(/[^a-z0-9-]/gi, '-')}`)
    return (await File.downloadFileAsync(from, file, { idempotent: true })).uri
  } catch {
    return null
  }
}

/** Puts a page on the phone's home screen, as an icon with the owner's picture. Undefined where phones can't do that. */
export function useAddHome({ path, name, picture, preview }: { /** Without a slash in front, e.g. p/asha-raman. */ path: string; name: string; picture: string | null; preview: boolean }) {
  const ui = useUi()
  if (!homeScreen?.canAddIcon?.()) return undefined
  return async () => {
    if (preview) return ui.toast.info('Visitors use this button to put your page on their home screen.')
    try {
      // The phone shows its own question from here on.
      if (!(await homeScreen!.addIcon(path, name, `quiree://${path}`, await pictureOf(picture, path)))) throw new Error()
    } catch {
      ui.toast.error('Your home screen didn’t accept the icon.')
    }
  }
}
