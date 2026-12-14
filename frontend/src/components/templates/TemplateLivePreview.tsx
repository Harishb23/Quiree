import { Suspense, memo, useEffect, useRef, useState } from 'react'
import { TemplateRenderer, TemplateThumbnail, isFullPageTemplate } from '../../templates'
import { businessTemplates } from '../../templates/business'
import { ProfileCard } from '../../cards/ProfileCard'
import type { PublicBusiness } from '../../types/business'
import type { PublicMode } from '../../types/api'
import frame from '../../templates/TemplateRenderer.module.scss'

export interface PreviewSource {
  fullName: string
  photoUrl: string | null
  permanentUrl: string
  mode: PublicMode
}

/**
 * Renders a template exactly as a QR visitor lands on it: full-page templates render themselves, the original
 * collection renders its mobile profile card, business templates render the storefront.
 */
export const TemplateLivePreview = memo(function TemplateLivePreview({
  templateKey,
  source,
  business,
}: {
  templateKey: string
  source: PreviewSource
  business?: PublicBusiness | null
}) {
  const Business = businessTemplates[templateKey]
  if (Business && business)
    return (
      <Suspense fallback={null}>
        <Business business={{ ...business, templateKey }} preview />
      </Suspense>
    )
  const mode = { ...source.mode, templateKey }
  return isFullPageTemplate(templateKey) ? (
    <TemplateRenderer templateKey={templateKey} {...source} mode={mode} />
  ) : (
    <ProfileCard {...source} mode={mode} templateKey={templateKey} />
  )
})

/** Scaled, non-interactive thumbnail (marketplace cards). */
export function TemplateThumb({
  templateKey,
  source,
  business,
  width,
  height,
}: {
  templateKey: string
  source: PreviewSource
  business?: PublicBusiness | null
  width: number
  height: number
}) {
  if (!businessTemplates[templateKey] || !business)
    return <TemplateThumbnail templateKey={templateKey} {...source} mode={{ ...source.mode, templateKey }} renderWidth={width} height={height} />
  return <ScaledBusiness templateKey={templateKey} business={business} width={width} height={height} />
}

function ScaledBusiness({ templateKey, business, width, height }: { templateKey: string; business: PublicBusiness; width: number; height: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => setScale(el.clientWidth / width || 0.5)
    update()
    if (typeof ResizeObserver === 'undefined') return
    const o = new ResizeObserver(update)
    o.observe(el)
    return () => o.disconnect()
  }, [width])
  const Business = businessTemplates[templateKey]!
  return (
    <div ref={ref} className={frame.thumbFrame} style={{ height }} aria-hidden inert>
      <div className={frame.thumbInner} style={{ width, transform: `scale(${scale})` }}>
        <Suspense fallback={null}>
          <Business business={{ ...business, templateKey }} preview compact />
        </Suspense>
      </div>
    </div>
  )
}
