import { useId } from 'react'
import { Link } from 'react-router-dom'
import { config } from '../../config'

/** The Quiree "Q", same shape and colours as the app icon and public/icons. */
export function LogoMark({ size = 32 }: { size?: number }) {
  // Own id per logo: a gradient that belongs to a hidden logo on the same page is not painted.
  const gradient = `logo${useId().replace(/\W/g, '')}`
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden style={{ flexShrink: 0 }}>
      <defs>
        <linearGradient id={gradient} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c4db1" />
          <stop offset="1" stopColor="#452269" />
        </linearGradient>
      </defs>
      <rect x="4" y="4" width="56" height="56" rx="14" fill={`url(#${gradient})`} />
      <circle cx="30.6" cy="30" r="12.25" fill="none" stroke="#fff" strokeWidth="5.9" />
      <path d="M34 33.5 45.3 44.9" stroke="#d4a94f" strokeWidth="5.7" strokeLinecap="round" />
    </svg>
  )
}

export function Logo({ to = '/', size = 30, compact = false }: { to?: string; size?: number; compact?: boolean }) {
  return (
    <Link
      to={to}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 10,
        fontWeight: 800,
        fontSize: size * 0.62,
        letterSpacing: '-0.02em',
        color: 'var(--q-purple-deep)',
      }}
      aria-label={`${config.appName} home`}
    >
      <LogoMark size={size} />
      {!compact && <span>{config.appName}</span>}
    </Link>
  )
}
