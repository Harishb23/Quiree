import { useEffect, useState, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import {
  ArrowRight,
  ChevronRight,
  House,
  Info,
  LayoutDashboard,
  LayoutTemplate,
  Mail,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Sparkles,
  Tag,
  X,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from '../components/ui/Logo'
import { Button } from '../components/ui/Button'
import { PageTransition } from '../components/ui/PageTransition'
import { useLeaving } from '../hooks/useLeaving'
import { usePreload } from '../hooks/usePreload'
import { useSlidingPill } from '../hooks/useSlidingPill'
import { useAuth } from '../context/AuthContext'
import { homeOf } from '../lib/accounts'
import { fromPublic } from '../pages/nextPages'
import { config } from '../config'
import { company, footerLinks } from '../content/siteContent'
import { socialLinks } from '../content/landingContent'
import { BrandIcon, platformLabels } from '../components/ui/BrandIcon'
import styles from './PublicLayout.module.scss'

// `anchor` items jump to a section of the home page, so they are never shown as the active page.
const navItems: { to: string; label: string; icon: LucideIcon; end?: boolean; anchor?: boolean }[] = [
  { to: '/', label: 'Home', icon: House, end: true },
  { to: '/about', label: 'About', icon: Info },
  { to: '/features', label: 'Features', icon: Sparkles },
  { to: '/pricing', label: 'Pricing', icon: Tag },
  { to: '/#templates', label: 'Templates', icon: LayoutTemplate, anchor: true },
  { to: '/contact', label: 'Contact', icon: MessageCircle },
]

/** The menu on phones: drops out of the header and goes back into it. */
function MobileMenu({ children }: { children: ReactNode }) {
  const { ref, leaving } = useLeaving<HTMLDivElement>()
  return (
    <div id="mobile-menu" ref={ref} className={styles.mobileMenu} data-leaving={leaving || undefined} inert={leaving}>
      {children}
    </div>
  )
}

/** Dims the page behind the open menu; a tap on it closes the menu. */
function MenuBackdrop({ onClose }: { onClose: () => void }) {
  const { ref, leaving } = useLeaving<HTMLDivElement>()
  return <div ref={ref} className={styles.menuBackdrop} data-leaving={leaving || undefined} onClick={onClose} aria-hidden />
}

export default function PublicLayout() {
  const { status, user } = useAuth()
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const navRef = useSlidingPill<HTMLElement>({ hover: true })
  usePreload(fromPublic)

  // Close the mobile menu on navigation.
  useEffect(() => setMenuOpen(false), [location.pathname, location.hash])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [menuOpen])

  const authenticated = status === 'authenticated'

  const actions = authenticated ? (
    <Button to={homeOf(user)} size="sm" icon={<LayoutDashboard />}>
      Dashboard
    </Button>
  ) : (
    <>
      <Button to="/login" variant="secondary" size="sm">
        Login
      </Button>
      <Button to="/register" size="sm" iconRight={<ArrowRight />}>
        Get Started
      </Button>
    </>
  )

  return (
    <div className={`app-bg ${styles.shell}`}>
      {/* Outside the header: its glass effect would keep the backdrop inside it. */}
      <AnimatePresence>{menuOpen && <MenuBackdrop key="backdrop" onClose={() => setMenuOpen(false)} />}</AnimatePresence>
      <header className={[styles.header, scrolled && styles.scrolled].filter(Boolean).join(' ')}>
        <div className={styles.headerInner}>
          <Logo />
          <nav ref={navRef} className={styles.desktopNav} aria-label="Main">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) => [styles.navLink, isActive && !item.anchor && styles.active].filter(Boolean).join(' ')}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className={styles.desktopActions}>{actions}</div>
          <button
            type="button"
            className={styles.menuButton}
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((o) => !o)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
        </div>
        <AnimatePresence>
          {menuOpen && (
            <MobileMenu key="menu">
              <nav aria-label="Mobile">
                {navItems.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => [styles.mobileLink, isActive && !item.anchor && styles.active].filter(Boolean).join(' ')}
                    onClick={() => setMenuOpen(false)}
                  >
                    <span className={styles.mobileIcon}>
                      <item.icon aria-hidden />
                    </span>
                    {item.label}
                    <ChevronRight className={styles.mobileArrow} aria-hidden />
                  </NavLink>
                ))}
              </nav>
              <div className={styles.mobileActions}>{actions}</div>
            </MobileMenu>
          )}
        </AnimatePresence>
      </header>

      <main className={styles.main}>
        <PageTransition />
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <div className={styles.footerBrand}>
            <Logo />
            <p>Your identity. Your business. One QR code. Personal and business digital profiles that never need reprinting.</p>
            <div className={styles.footerContact}>
              <a href={`mailto:${company.email}`}>
                <Mail size={15} /> {company.email}
              </a>
              <a href={`tel:${company.phone.replace(/[^\d+]/g, '')}`}>
                <Phone size={15} /> {company.phone}
              </a>
              <span>
                <MapPin size={15} /> {company.address}
              </span>
            </div>
            <ul className={styles.socials} aria-label="Social media">
              {socialLinks.map(({ platform, href }) => {
                const label = platformLabels[platform]
                return (
                  <li key={platform}>
                    {href ? (
                      <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label}>
                        <BrandIcon platform={platform} size={16} />
                      </a>
                    ) : (
                      <span className={styles.socialSoon} title={`${label} — coming soon`}>
                        <BrandIcon platform={platform} size={16} />
                        <span className="sr-only">{label} (coming soon)</span>
                      </span>
                    )}
                  </li>
                )
              })}
            </ul>
            <Button to={authenticated ? homeOf(user) : '/register'} size="sm" iconRight={<ArrowRight />}>
              {authenticated ? 'Go to Dashboard' : 'Create your profile'}
            </Button>
          </div>
          {(
            [
              ['Product', footerLinks.product],
              ['Personal', footerLinks.personal],
              ['Business', footerLinks.business],
              ['Support', footerLinks.support],
            ] as const
          ).map(([heading, links]) => (
            <nav key={heading} className={styles.footerCol} aria-label={`${heading} links`}>
              <h4>{heading}</h4>
              {links.map((l) => (
                <Link key={l.label} to={l.to}>
                  {l.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <div className={styles.footerBottom}>
          <span>
            © {new Date().getFullYear()} {config.appName}. All rights reserved.
          </span>
          <span className={styles.footerLegal}>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </span>
        </div>
      </footer>
    </div>
  )
}
