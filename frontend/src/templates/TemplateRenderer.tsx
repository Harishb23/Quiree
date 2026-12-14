import { Suspense, useEffect, useRef, useState } from 'react'
import { getTemplate } from './registry'
import { ProfileCard } from '../cards/ProfileCard'
import type { TemplateProps } from './types'
import styles from './TemplateRenderer.module.scss'

function TemplateFallback() {
  return <div className={styles.loading} aria-busy="true" aria-label="Loading design" />
}

/** Dynamically renders the template selected for a mode. */
export function TemplateRenderer({ templateKey, ...props }: TemplateProps & { templateKey?: string | null }) {
  const { component: Component, key } = getTemplate(templateKey ?? props.mode.templateKey)
  return (
    <div data-template={key} className={styles.root}>
      <Suspense fallback={<TemplateFallback />}>
        <Component {...props} />
      </Suspense>
    </div>
  )
}

/**
 * Miniature, non-interactive live preview of a template as viewers see it after scanning, rendered at the given
 * width (phone or desktop) and scaled to fit. Used by the template marketplace and the marketing showcase.
 * Full-page templates render themselves; the original collection renders its mobile profile card.
 */
export function TemplateThumbnail({
  templateKey,
  renderWidth = 440,
  height = 300,
  ...props
}: TemplateProps & { templateKey: string; renderWidth?: number; height?: number }) {
  const frameRef = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(0.5)
  const def = getTemplate(templateKey)

  useEffect(() => {
    const el = frameRef.current
    if (!el) return
    const update = () => setScale(el.clientWidth / renderWidth || 0.5)
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [renderWidth])

  const Component = def.component
  return (
    <div ref={frameRef} className={styles.thumbFrame} style={{ height }} aria-hidden inert>
      <div className={styles.thumbInner} style={{ width: renderWidth, transform: `scale(${scale})` }}>
        {def.fullPage && def.key === templateKey ? (
          <Suspense fallback={<TemplateFallback />}>
            <Component {...props} mode={{ ...props.mode, templateKey }} compact />
          </Suspense>
        ) : (
          <ProfileCard
            fullName={props.fullName}
            photoUrl={props.photoUrl}
            permanentUrl={props.permanentUrl}
            mode={props.mode}
            templateKey={templateKey}
            compact
          />
        )}
      </div>
    </div>
  )
}
