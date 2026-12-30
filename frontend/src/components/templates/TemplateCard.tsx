import { useEffect, useRef, useState } from 'react'
import { Check, Eye, Lock, Monitor, Smartphone, Wand2 } from 'lucide-react'
import type { PlanTier, TemplateInfo } from '../../types/api'
import type { PublicBusiness } from '../../types/business'
import { templateTier } from '../../lib/entitlements'
import { assetUrl } from '../../lib/url'
import { Button } from '../ui/Button'
import { FadeImg } from '../ui/FadeImg'
import { PremiumBadge } from './PremiumBadge'
import { TemplateThumb, type PreviewSource } from './TemplateLivePreview'
import styles from './Templates.module.scss'

export const CATEGORY_LABELS: Record<string, string> = {
  personal: 'Personal',
  professional: 'Professional',
  business: 'Business',
  portfolio: 'Portfolio',
  restaurant: 'Restaurant',
  creator: 'Creator',
  corporate: 'Corporate',
}

/** Renders children only once the card scrolls near the viewport (keeps the marketplace fast). */
function useNearViewport<T extends Element>() {
  const ref = useRef<T>(null)
  const [near, setNear] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    if (near || !ref.current) return
    const io = new IntersectionObserver((e) => e.some((x) => x.isIntersecting) && setNear(true), { rootMargin: '300px' })
    io.observe(ref.current)
    return () => io.disconnect()
  }, [near])
  return { ref, near }
}

export function TemplateCard({
  template,
  source,
  business,
  selected,
  busy,
  onDetails,
  onLivePreview,
  onUse,
}: {
  template: TemplateInfo
  source: PreviewSource
  business?: PublicBusiness | null
  selected?: boolean
  busy?: boolean
  onDetails: () => void
  onLivePreview: () => void
  onUse: () => void
}) {
  const [device, setDevice] = useState<'mobile' | 'desktop'>('mobile')
  const { ref, near } = useNearViewport<HTMLDivElement>()
  const tier: PlanTier = templateTier(template)
  const image = assetUrl(template.previewImageUrl)

  return (
    <article className={[styles.card, selected && styles.cardSelected, template.isLocked && styles.cardLocked].filter(Boolean).join(' ')}>
      <div ref={ref} className={styles.thumb} data-device={device}>
        <button type="button" className={styles.thumbHit} onClick={onDetails} aria-label={`View details of ${template.name}`} />
        {image ? (
          <FadeImg src={image} alt="" className={styles.thumbImg} loading="lazy" />
        ) : near ? (
          device === 'mobile' ? (
            <div className={styles.miniPhone}>
              <TemplateThumb templateKey={template.key} source={source} business={business} width={390} height={254} />
            </div>
          ) : (
            <div className={styles.miniDesktop}>
              <TemplateThumb templateKey={template.key} source={source} business={business} width={1280} height={190} />
            </div>
          )
        ) : (
          <div className={styles.thumbSkeleton} />
        )}
        <div className={styles.thumbTop}>
          <PremiumBadge tier={tier} locked={template.isLocked} size="sm" />
          {selected && (
            <span className={styles.inUse}>
              <Check aria-hidden /> In use
            </span>
          )}
        </div>
        <div className={styles.deviceToggle} role="group" aria-label="Thumbnail device">
          <button type="button" aria-pressed={device === 'mobile'} onClick={() => setDevice('mobile')} aria-label="Mobile preview">
            <Smartphone aria-hidden />
          </button>
          <button type="button" aria-pressed={device === 'desktop'} onClick={() => setDevice('desktop')} aria-label="Desktop preview">
            <Monitor aria-hidden />
          </button>
        </div>
        {template.isLocked && (
          <span className={styles.lockVeil} aria-hidden>
            <Lock />
          </span>
        )}
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTitle}>
          <h3>{template.name}</h3>
          <span className={styles.category}>{CATEGORY_LABELS[template.category ?? 'personal'] ?? template.category}</span>
        </div>
        <p>{template.description}</p>
        <div className={styles.cardActions}>
          <Button size="sm" variant="ghost" onClick={onDetails}>
            View Details
          </Button>
          <Button size="sm" variant="secondary" icon={<Eye />} onClick={onLivePreview}>
            Live Preview
          </Button>
          <Button size="sm" variant={template.isLocked ? 'premium' : 'primary'} icon={template.isLocked ? <Lock /> : <Wand2 />} loading={busy} disabled={selected} onClick={onUse}>
            {selected ? 'Selected' : template.isLocked ? `Unlock with ${tier}` : 'Use Template'}
          </Button>
        </div>
      </div>
    </article>
  )
}
