import { useMemo } from 'react'
import { publicBusinessApi } from '@/api/businessApi'
import { config } from '@/config'
import { useUi } from '@/context/UiContext'
import { shareLink } from '@/lib/share'
import type { PublicBusiness, TrackableEvent } from '@/types/business'
import { followLink } from './follow'
import type { PageMessage } from './pageScript'
import { shopRequest, type ShopTarget } from './requests'
import { useAddHome } from './useAddHome'
import { WebScreen } from './WebScreen'

/** A business page as the website shows it. */
export function ShopWeb({ business, target, preview, onFail, onExit }: { business: PublicBusiness; target?: ShopTarget | null; preview: boolean; onFail: () => void; onExit?: () => void }) {
  const ui = useUi()
  const open = target?.open
  const id = target?.id
  const addHome = useAddHome({ path: `business/${encodeURIComponent(business.slug)}`, name: business.name, picture: business.logoUrl, preview })
  const home = !!addHome
  const request = useMemo(() => shopRequest(business, { preview, home, target: open ? { open, id } : null }), [business, preview, home, open, id])

  async function share() {
    const result = await shareLink(`${config.origin}/business/${encodeURIComponent(business.slug)}`, business.name)
    if (result === 'copied') ui.toast.success('Link copied to clipboard.')
  }

  function onMessage(m: PageMessage) {
    if (m.t === 'share') void share()
    if (m.t === 'go' && !preview) followLink(m.to)
    if (m.t === 'event') {
      const { type, productId } = m.body as { type: TrackableEvent; productId?: string | null }
      // The view itself is counted where the page is opened.
      if (type !== 'ProfileView') publicBusinessApi.track(business.slug, type, productId ?? undefined)
    }
  }

  return <WebScreen title={business.name} request={request} onMessage={onMessage} onFail={onFail} onShare={() => void share()} onHome={addHome && (() => void addHome())} onExit={onExit} />
}
