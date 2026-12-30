import { memo, useMemo } from 'react'
import type { PinnedStage } from '@/components/ui/FormScroll'
import { THEMES } from '@/lib/business'
import { onBrandText } from '@/lib/color'
import { StorefrontStill } from '@/storefront/Storefront'
import { colors } from '@/theme'
import type { BusinessTheme, PublicBusiness } from '@/types/business'
import { coverLook } from '@/web/designs'
import { isWebDesign } from '@/web/drawnInApp'
import { shopRequest } from '@/web/requests'
import { DesignCover, WebStill } from '@/web/WebStill'
import { LiveStage, useStageHeight, type StageButton, type StagePage, type StageSize } from './LiveStage'
import { StageTag } from './StageTag'

const BUTTONS: StageButton[] = [{ label: 'Call' }, { label: 'Send an enquiry', main: true }]

/**
 * The live preview of a shop's page, for the `stage` of a Screen. Swiping it chooses another of the four built-in
 * looks. A shop with a design from the gallery shows that one.
 */
export function useShopStage({ shop, onTheme, size, onOpen, onTag, hint }: {
  shop: PublicBusiness
  onTheme: (theme: BusinessTheme) => void
  size: StageSize
  onOpen: () => void
  /** Tapping the name of the look. */
  onTag?: () => void
  hint?: boolean
}): PinnedStage {
  const height = useStageHeight(size)
  const { brandColor, templateKey } = shop
  const pages = useMemo<StagePage[]>(() => {
    const brand = /^#[0-9a-f]{6}$/i.test(brandColor) ? brandColor : colors.purple
    const look = (key: string, name: string, page: string): StagePage => ({
      key,
      name,
      bar: { page, bg: colors.white, border: colors.border, accent: brand, onAccent: onBrandText(brand), buttonBg: colors.white, buttonText: colors.text, dark: false },
      buttons: BUTTONS,
    })
    return templateKey ? [look(templateKey, 'Your design', isWebDesign(templateKey) ? coverLook(templateKey).page : '#f6f5fa')] : THEMES.map((t) => look(t.value, t.label, t.value === 'minimal' ? colors.white : '#f6f5fa'))
  }, [brandColor, templateKey])
  const name = pages.find((p) => p.key === shop.theme)?.name
  return {
    height,
    node: (
      <LiveStage
        pages={pages}
        value={templateKey ?? shop.theme}
        onChange={templateKey ? undefined : (key) => onTheme(key as BusinessTheme)}
        render={(key, complete) => <Still shop={shop} look={key} complete={complete} />}
        height={height}
        onOpen={onOpen}
        hint={hint}
        tag={size === 'normal' && !templateKey && name ? <StageTag name={name} onPress={onTag} /> : undefined}
      />
    ),
  }
}

const Still = memo(function Still({ shop, look, complete }: { shop: PublicBusiness; look: string; complete: boolean }) {
  const shown = useMemo<PublicBusiness>(() => {
    const own = shop.templateKey ? shop : { ...shop, theme: look as BusinessTheme }
    // Of the pages at the sides only the top is ever seen.
    return complete ? own : { ...own, featuredProducts: own.featuredProducts.slice(0, 2), services: own.services.slice(0, 1), offers: own.offers.slice(0, 1), gallery: own.gallery.slice(0, 3), reviews: [] }
  }, [shop, look, complete])
  const design = shown.templateKey
  if (isWebDesign(design)) {
    const cover = <DesignCover design={design} name={shown.name} line={shown.categoryName} photoUrl={shown.logoUrl} />
    return complete ? <WebStill request={shopRequest(shown, { preview: true, quiet: true })} cover={cover} /> : cover
  }
  return <StorefrontStill business={shown} />
})
