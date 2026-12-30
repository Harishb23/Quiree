import { useEffect, useRef, useState, type ReactNode } from 'react'
import QRCode from 'qrcode'
import { Globe, Mail, MapPin, MessageCircle, Phone, PlayCircle } from 'lucide-react'
import { BrandIcon } from '../../components/ui/BrandIcon'
import { FadeImg } from '../../components/ui/FadeImg'
import type { ProfileView, QuickActionKey } from './useProfileView'

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ')

export function ActionIcon({ kind, size = 18 }: { kind: QuickActionKey; size?: number }) {
  const props = { size, 'aria-hidden': true as const }
  switch (kind) {
    case 'call':
      return <Phone {...props} />
    case 'whatsapp':
      return <MessageCircle {...props} />
    case 'email':
      return <Mail {...props} />
    case 'website':
      return <Globe {...props} />
    default:
      return <MapPin {...props} />
  }
}

/** Profile photo with an initials fallback. */
export function Portrait({ v, className, alt }: { v: ProfileView; className?: string; alt?: string }) {
  return v.photo ? (
    <FadeImg src={v.photo} alt={alt ?? v.fullName} className={className} loading="eager" decoding="async" />
  ) : (
    <span className={className} role="img" aria-label={v.fullName} data-initials>
      {v.initials}
    </span>
  )
}

/** Quick contact links (call, WhatsApp, email, website, directions). */
export function QuickActions({
  v,
  className,
  itemClassName,
  showLabels = true,
  iconSize,
}: {
  v: ProfileView
  className?: string
  itemClassName?: string
  showLabels?: boolean
  iconSize?: number
}) {
  if (!v.quickActions.length) return null
  return (
    <nav className={className} aria-label="Contact">
      {v.quickActions.map((a) => (
        <a
          key={a.key}
          href={a.href}
          className={itemClassName}
          data-action={a.key}
          target={a.external ? '_blank' : undefined}
          rel={a.external ? 'noopener noreferrer' : undefined}
          aria-label={showLabels ? undefined : a.label}
        >
          <ActionIcon kind={a.key} size={iconSize} />
          {showLabels && <span>{a.label}</span>}
        </a>
      ))}
    </nav>
  )
}

export function SocialIcons({ v, className, itemClassName, withLabels = false }: { v: ProfileView; className?: string; itemClassName?: string; withLabels?: boolean }) {
  if (!v.show('social') || !v.data.socialLinks.length) return null
  return (
    <div className={className}>
      {v.data.socialLinks.map((l) => (
        <a key={l.platform} href={l.href} target="_blank" rel="noopener noreferrer" className={itemClassName} aria-label={withLabels ? undefined : l.label} data-social={l.platform}>
          <BrandIcon platform={l.platform} size={18} />
          {withLabels && <span>{l.label}</span>}
        </a>
      ))}
    </div>
  )
}

export function VideoBlock({ v, className, title = 'Video introduction' }: { v: ProfileView; className?: string; title?: string }) {
  if (!v.video) return null
  if (v.videoEmbed)
    return (
      <div className={className}>
        <iframe
          src={v.videoEmbed}
          title={title}
          loading="lazy"
          allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      </div>
    )
  return (
    <a className={className} href={v.video} target="_blank" rel="noopener noreferrer" data-video-link>
      <PlayCircle aria-hidden /> <span>{title}</span>
    </a>
  )
}

/** QR of the permanent profile URL, generated in the browser (nothing but the URL is encoded). */
export function useQrDataUrl(url: string, dark = '#111111', light = '#ffffff') {
  const [src, setSrc] = useState<string | null>(null)
  useEffect(() => {
    let cancelled = false
    QRCode.toDataURL(url, { margin: 1, width: 320, color: { dark, light }, errorCorrectionLevel: 'M' })
      .then((d) => !cancelled && setSrc(d))
      .catch(() => !cancelled && setSrc(null))
    return () => {
      cancelled = true
    }
  }, [url, dark, light])
  return src
}

/** Fades content in as it scrolls into view. Disabled for thumbnails and reduced-motion users. */
export function Reveal({ children, className, as: Tag = 'section', disabled, delay = 0, id }: {
  children: ReactNode
  className?: string
  as?: 'section' | 'div' | 'article' | 'li'
  disabled?: boolean
  delay?: number
  id?: string
}) {
  const ref = useRef<HTMLElement>(null)
  const [visible, setVisible] = useState(!!disabled)
  useEffect(() => {
    if (disabled || visible) return
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true)
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true)
          io.disconnect()
        }
      },
      { rootMargin: '0px 0px -8% 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [disabled, visible])
  return (
    <Tag
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ref={ref as any}
      id={id}
      className={className}
      data-reveal={visible ? 'in' : 'out'}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </Tag>
  )
}
