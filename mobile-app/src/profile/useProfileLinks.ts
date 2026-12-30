import { useMemo } from 'react'
import { publicApi } from '@/api/endpoints'
import { useUi } from '@/context/UiContext'
import { classifyProfileLink } from '@/lib/profileEvents'
import { openUrl } from '@/lib/share'
import type { ProfileEventType } from '@/types/api'
import type { LinkMeta } from './kit'

/** Opens a profile's links and counts visits and taps for its owner. Nothing is counted in the owner's preview. */
export function useProfileLinks(slug: string, modeId: string, preview: boolean) {
  const ui = useUi()
  return useMemo(() => {
    const track = (type: ProfileEventType, detail?: string) => {
      if (!preview) publicApi.track(slug, type, { modeId, detail })
    }
    const openLink = (href: string, meta?: LinkMeta) => {
      const hit = classifyProfileLink(href, meta)
      if (hit) track(hit.type, hit.detail)
      void openUrl(href).then((ok) => {
        if (!ok) ui.toast.error('Nothing on this phone can open that link.')
      })
    }
    return { track, openLink }
  }, [preview, slug, modeId, ui])
}
