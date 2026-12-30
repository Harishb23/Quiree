import { useCallback, useEffect, useState } from 'react'
import { AppState } from 'react-native'
import { config } from '@/config'
import { useUi } from '@/context/UiContext'
import { BrandedQrTile } from '@/qr/BrandedQr'
import { useCapture } from '@/qr/useCapture'
import homeScreen from '../../../modules/home-screen'

export interface WidgetCode {
  url: string
  /** The shop's name. A person's code carries the app's own. */
  name?: string
  /** The page of the app that a tap on the widget opens. */
  page: string
}

const possible = () => !!homeScreen?.canAddWidget()
const now = () => homeScreen?.widget() ?? null

/**
 * A QR code as a widget on the phone's home screen, for Android phones whose home screen allows it (`available`).
 * Null stands for a code that isn't one's own. Render `stage` anywhere on the page.
 */
export function useHomeWidget(code: WidgetCode | null) {
  const ui = useUi()
  const { url = '', name, page = '' } = code ?? {}
  const { capture, stage } = useCapture(640, (w) => <BrandedQrTile url={url} width={w} name={name} />)
  const [allowed] = useState(possible)
  const [widget, setWidget] = useState(now)
  const [busy, setBusy] = useState(false)
  const available = allowed && !!code
  const title = name ?? config.appName
  const link = `${config.scheme}://${page}`

  // Someone comes back from the home screen, where the widget may have been added or removed.
  useEffect(() => {
    if (!available) return
    let later: ReturnType<typeof setTimeout>
    const sub = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return
      setWidget(now())
      // The phone may need a moment to put a new one there.
      clearTimeout(later)
      later = setTimeout(() => setWidget(now()), 1200)
    })
    return () => {
      sub.remove()
      clearTimeout(later)
    }
  }, [available])

  const show = useCallback(async () => {
    await homeScreen!.setWidget(await capture(), url, title, link)
    setWidget(now())
  }, [capture, url, title, link])

  // It was added from the phone's own list and is still empty, or the shop has got a new name or code.
  const outdated = available && !!widget?.placed && (!widget.code || (widget.link === link && (widget.code !== url || widget.title !== title)))
  useEffect(() => {
    if (!outdated) return
    const timer = setTimeout(() => void show().catch(() => {}), 0)
    return () => clearTimeout(timer)
  }, [outdated, show])

  async function add() {
    setBusy(true)
    try {
      const placed = !!widget?.placed
      await show()
      if (placed) ui.toast.success('The widget on your home screen shows this code now.')
      else if (!(await homeScreen!.addWidget())) ui.toast.error('Your home screen doesn’t allow this. Save the picture instead.')
    } catch {
      ui.toast.error('That didn’t work. Please try again.')
    } finally {
      setBusy(false)
    }
  }

  return { available, here: !!widget?.placed && widget.link === link, busy, add: () => void add(), stage }
}
