import { Fragment, useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BellRing,
  BriefcaseBusiness,
  Check,
  ChevronLeft,
  ChevronRight,
  Code2,
  Contact,
  Croissant,
  Flower2,
  Footprints,
  Gem,
  Handshake,
  Infinity as InfinityIcon,
  LayoutTemplate,
  MapPin,
  MessageCircle,
  MessageSquareText,
  Navigation,
  Palette,
  Phone,
  QrCode,
  Quote,
  ScanLine,
  Shapes,
  Scissors,
  Shirt,
  ShoppingBasket,
  Smartphone,
  Sparkles,
  Store,
  Tag,
  TrendingUp,
  UserRound,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react'
import { AnimatePresence } from 'motion/react'
import { Button } from '../../components/ui/Button'
import { PhotoWall } from '../../components/ui/PhotoWall'
import { useAuth } from '../../context/AuthContext'
import { TemplateThumbnail, templates } from '../../templates'
import { features, hero } from '../../content/siteContent'
import {
  analyticsPoints,
  businessCategories,
  homeFaq,
  landingSteps,
  offerings,
  testimonialPlaceholders,
  type BusinessCategoryKey,
} from '../../content/landingContent'
import { categoryPhotos, corePhotos, samplePhotos, stepPhotos } from '../../content/photos'
import { sampleModes, sampleOwner } from '../../content/sampleProfile'
import { sampleBusinessFor, sampleModeFor } from '../../content/templateSamples'
import { TemplateThumb } from '../../components/templates/TemplateLivePreview'
import { businessTemplates } from '../../templates/business'
import type { TemplateCategory } from '../../types/api'
import { homeOf } from '../../lib/accounts'
import { CtaBanner, DecorativeQr, FeatureIcon, Mark, PlanGrid, SectionHeading } from './shared'
import { FaqList } from './FaqList'
import { TurningCard } from './TurningCard'
import { prefersReducedMotion } from '../../lib/motion'
import { useLeaving } from '../../hooks/useLeaving'
import { usePreload } from '../../hooks/usePreload'
import { useRevealOnScroll } from '../../hooks/useRevealOnScroll'
import { useSlidingPill } from '../../hooks/useSlidingPill'
import { CountUp } from '../../components/ui/CountUp'
import { stagger } from '../../lib/motion'
import { useInView, useMagnet, useOnScreen, usePointerLayers, usePointerTilt, useScrollEffects, useScrollProgress } from './motion'
import styles from './Marketing.module.scss'
import l from './Landing.module.scss'

const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

/** Personal and business are separate accounts: sign-up links pick the type; signed-in users go to their own dashboard. */
function useStartTarget() {
  const { status, user } = useAuth()
  const authed = status === 'authenticated'
  const home = homeOf(user)
  return { authed, home, personal: authed ? home : '/register', business: authed ? home : '/register?type=business' }
}

// Illustrative sample business used in visuals only (clearly labelled "Sample" wherever shown).
const sampleBusiness = {
  name: 'Bloom & Petal',
  category: 'Flower Shop',
  area: 'MG Road',
  offer: '10% off wedding orders',
  products: [
    { name: 'Rose Bouquet', photo: samplePhotos.rose },
    { name: 'Orchid Pot', photo: samplePhotos.orchid },
    { name: 'Sunflower Box', photo: samplePhotos.sunflower },
    { name: 'Table Décor', photo: samplePhotos.table },
  ],
}

/** A photo that fills its box. The text next to it says what it is about, so screen readers skip it. */
function Photo({ src, className }: { src: string; className?: string }) {
  return (
    <span className={cx(l.photo, className)} aria-hidden>
      <img src={src} alt="" loading="lazy" decoding="async" />
    </span>
  )
}

// ---------------------------------------------------------------- Hero

type Audience = 'personal' | 'business'

/** Real templates from the registry, shown with demo content (src/content/templateSamples.ts) in the hero phone. */
const showcase: Record<Audience, { key: string; name: string; category?: TemplateCategory }[]> = {
  personal: [
    { key: 'signature-card', name: 'Signature Card', category: 'professional' },
    { key: 'story-profile', name: 'Story Profile', category: 'creator' },
    { key: 'executive-elite', name: 'Executive Elite', category: 'professional' },
    { key: 'boarding-pass', name: 'Boarding Pass', category: 'portfolio' },
    { key: 'creator-studio', name: 'Creator Studio', category: 'creator' },
  ],
  business: [
    { key: 'living-skyline', name: 'Living Skyline' },
    { key: 'business-signature', name: 'Business Signature' },
    { key: 'restaurant-pro', name: 'Restaurant Pro' },
    { key: 'corporate-enterprise', name: 'Corporate Enterprise' },
  ],
}

/** Their code, fetched ahead so that no page is still loading when it is its turn. */
const showcaseCode = [
  () => import('../../templates/executive-elite/ExecutiveElite'),
  () => import('../../templates/creator-studio/CreatorStudio'),
  () => import('../../templates/signature-card/SignatureCard'),
  () => import('../../templates/story-profile/StoryProfile'),
  () => import('../../templates/boarding-pass/BoardingPass'),
  () => import('../../templates/business/LivingSkyline'),
  () => import('../../templates/business/BusinessSignature'),
  () => import('../../templates/business/RestaurantPro'),
  () => import('../../templates/business/CorporateEnterprise'),
]

const SHOWCASE_MS = 6500

/**
 * The glass of a phone. When `page` changes, the new page fades in over the last one, which stays until it is
 * covered: there is never an empty phone in between.
 */
function PhoneGlass({ page, className, children }: { page: string | number; className?: string; children: ReactNode }) {
  return (
    <div className={cx(l.glass, className)}>
      <AnimatePresence>
        <GlassPage key={page}>{children}</GlassPage>
      </AnimatePresence>
    </div>
  )
}

function GlassPage({ children }: { children: ReactNode }) {
  const { ref, leaving } = useLeaving<HTMLDivElement>(undefined, 1500)
  return (
    <div ref={ref} className={l.glassPage} data-leaving={leaving || undefined} inert={leaving}>
      {children}
    </div>
  )
}

function ShowcaseScreen({ templateKey, category, height }: { templateKey: string; category?: TemplateCategory; height: number }) {
  const source = {
    fullName: sampleOwner.fullName,
    photoUrl: sampleOwner.photoUrl,
    permanentUrl: sampleOwner.permanentUrl,
    mode: sampleModeFor(category, templateKey),
  }
  return <TemplateThumb templateKey={templateKey} source={source} business={sampleBusinessFor(templateKey)} width={390} height={height} />
}

const MAIN_FRAME = 1400

/** Main phone screen: slowly scrolls through the whole template page, like a visitor would after scanning. */
function MainScreen({ templateKey, category }: { templateKey: string; category?: TemplateCategory }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    const inner = el?.querySelector<HTMLElement>('[class*=thumbInner]')
    if (!el || !inner || typeof ResizeObserver === 'undefined') return
    const update = () => {
      const page = Math.min(inner.getBoundingClientRect().height, MAIN_FRAME)
      const distance = Math.max(0, Math.round(page - el.clientHeight))
      el.style.setProperty('--scroll', `${distance}px`)
      el.toggleAttribute('data-scrolls', distance > 0)
    }
    update()
    const o = new ResizeObserver(update)
    o.observe(inner)
    return () => o.disconnect()
  }, [templateKey])
  return (
    <div ref={ref} className={l.mainScreen} data-live style={{ '--dur': `${SHOWCASE_MS}ms` } as CSSProperties}>
      <div className={l.mainScroll}>
        <ShowcaseScreen templateKey={templateKey} category={category} height={MAIN_FRAME} />
      </div>
    </div>
  )
}

/** Hero demo: a phone rendering our actual profile templates, auto-rotating, with a Personal / Business switch. */
function HeroShowcase({ onScreen }: { onScreen: boolean }) {
  const tiltRef = usePointerTilt<HTMLDivElement>()
  const switchRef = useSlidingPill<HTMLDivElement>()
  const [{ audience, index, change }, setShown] = useState({ audience: 'personal' as Audience, index: 0, change: 0 })
  const [held, setPaused] = useState(false)
  const paused = held || !onScreen
  const list = showcase[audience]
  const current = list[index % list.length]!
  const next = list[(index + 1) % list.length]!
  const prev = list[(index + list.length - 1) % list.length]!
  usePreload(showcaseCode)

  const pick = (a: Audience, i = 0) =>
    setShown((s) => (s.audience === a && s.index === i ? s : { audience: a, index: i, change: s.change + 1 }))

  useEffect(() => {
    if (paused || prefersReducedMotion()) return
    const t = window.setTimeout(() => {
      if (index + 1 < list.length) pick(audience, index + 1)
      else pick(audience === 'personal' ? 'business' : 'personal')
    }, SHOWCASE_MS)
    return () => window.clearTimeout(t)
  }, [index, audience, paused, list.length])

  return (
    <div
      ref={tiltRef}
      className={l.showcase}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <span className={l.halo} data-depth="12" aria-hidden>
        <i />
        <i />
      </span>
      <div className={l.qrNote} aria-hidden>
        <span className={l.qrNoteCard}>
          <DecorativeQr size={78} building />
          <span key={change} className={l.qrBeam} />
        </span>
        <span className={l.qrNoteText}>
          Your
          <br />
          Digital
          <br />
          Identity
        </span>
        <svg className={l.qrNoteArrow} viewBox="0 0 60 50">
          <path d="M54 4C58 26 40 42 10 40M10 40l9-8M10 40l10 7" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      {/* The code has been scanned: its light runs to the phone, and the page opens from there. */}
      <span key={`light-${change}`} className={l.scanLight} data-first={change ? undefined : ''} aria-hidden>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none">
          <path d="M96 4C98 58 58 84 4 82" pathLength={100} />
          <path d="M96 4C98 58 58 84 4 82" pathLength={100} />
        </svg>
        <i />
      </span>
      <div ref={switchRef} className={l.showcaseSwitch} role="tablist" aria-label="Template type">
        {(['personal', 'business'] as const).map((a) => (
          <button key={a} type="button" role="tab" aria-selected={audience === a} className={audience === a ? l.switchActive : undefined} onClick={() => pick(a)}>
            {a === 'personal' ? <UserRound aria-hidden /> : <Store aria-hidden />}
            {a === 'personal' ? 'Personal' : 'Business'}
          </button>
        ))}
      </div>

      <div className={l.showcaseStage} data-drift="out" aria-hidden>
        <span className={l.goldRing} />
        <span className={cx(l.goldRing, l.goldRingInner)} />
        <div className={cx(l.sidePhone, l.sideLeft)}>
          <PhoneGlass page={change} className={l.sideScreen}>
            <ShowcaseScreen templateKey={prev.key} category={prev.category} height={520} />
          </PhoneGlass>
        </div>
        <div className={cx(l.sidePhone, l.sideRight)}>
          <PhoneGlass page={change} className={l.sideScreen}>
            <ShowcaseScreen templateKey={next.key} category={next.category} height={520} />
          </PhoneGlass>
        </div>

        <div className={l.phoneStand} data-drift="out">
          <div className={l.mainPhone} data-turn={change ? audience : undefined}>
            <span className={l.mainNotch} />
            <div className={l.mainUrl}>
              <QrCode /> yourdomain.com/p/{audience === 'personal' ? 'arjunmehra' : 'demo'}
            </div>
            <PhoneGlass page={change} className={cx(l.mainGlass, change > 0 && l.opensFromScan)}>
              <MainScreen templateKey={current.key} category={current.category} />
            </PhoneGlass>
            {!paused && !prefersReducedMotion() && <span className={l.showcaseProgress} key={`bar-${change}`} style={{ '--dur': `${SHOWCASE_MS}ms` } as CSSProperties} />}
          </div>
        </div>

        <span className={l.scanBadge}>
          <ScanLine /> Scan → this page opens
        </span>
      </div>

      <p className={l.showcaseCaption} aria-live="polite">
        <strong>{current.name}</strong> · {audience === 'personal' ? 'Personal template' : 'Business storefront'}
        <span className={l.sampleTag}>Sample content</span>
      </p>
      <div className={l.showcaseChips}>
        {list.map((t, i) => (
          <button key={t.key} type="button" aria-pressed={t.key === current.key} className={t.key === current.key ? l.chipActive : undefined} onClick={() => pick(audience, i)}>
            {t.name}
          </button>
        ))}
      </div>
    </div>
  )
}

const sparkles: [string, string][] = [
  ['8%', '18%'], ['46%', '10%'], ['52%', '78%'], ['92%', '22%'], ['30%', '88%'], ['70%', '6%'], ['96%', '70%'], ['4%', '62%'],
]

function ScrollProgress() {
  const ref = useScrollProgress<HTMLDivElement>()
  return <div ref={ref} className={l.scrollProgress} aria-hidden />
}

/** Product facts counted from the code itself (template registry, storefronts, seeded categories) — no invented usage stats. */
const heroFacts: { icon: LucideIcon; value: number; label: string }[] = [
  { icon: LayoutTemplate, value: templates.length, label: 'Profile templates' },
  { icon: Store, value: Object.keys(businessTemplates).length, label: 'Business storefronts' },
  { icon: Shapes, value: businessCategories.length, label: 'Business categories' },
  { icon: QrCode, value: 1, label: 'Permanent QR code' },
]

function HeroFacts() {
  return (
    <ul className={l.factBar} aria-label="Quiree at a glance" data-reveal="group">
      {heroFacts.map(({ icon: Icon, value, label }, i) => (
        <li key={label}>
          <span className={l.factIcon}>
            <Icon aria-hidden />
          </span>
          <span className={l.factText}>
            <strong>
              <CountUp value={value} duration={1300 + i * 200} />
            </strong>
            <small>{label}</small>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Laurel({ flip }: { flip?: boolean }) {
  return (
    <svg viewBox="0 0 24 48" className={l.laurel} style={flip ? { scale: '-1 1' } : undefined} aria-hidden>
      <path d="M18 46C8 38 5 24 10 4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      {[8, 16, 24, 32, 40].map((y, i) => (
        <ellipse key={y} cx={i < 2 ? 8.5 : 7 + i * 0.9} cy={y} rx="5" ry="2.4" transform={`rotate(-35 ${7 + i} ${y})`} fill="currentColor" />
      ))}
    </svg>
  )
}

function Hero() {
  const { authed, home } = useStartTarget()
  const words = hero.titleStart.split(' ')
  const { ref, onScreen } = useOnScreen<HTMLElement>()
  const actionsRef = useMagnet<HTMLDivElement>()
  usePointerLayers(ref)
  return (
    <section ref={ref} className={l.heroShell} data-away={!onScreen || undefined} aria-labelledby="hero-title">
      <div className={l.heroAura} data-drift="out" aria-hidden />
      <span className={l.heroLight} data-light="" aria-hidden />
      <div className={l.orbs} data-depth="22" aria-hidden>
        <span />
        <span />
        <span />
      </div>
      <div className={l.sparkles} data-drift="out" aria-hidden>
        {sparkles.map((p, i) => (
          <span key={i} style={{ left: p[0], top: p[1], ...stagger(i) } as CSSProperties} />
        ))}
      </div>
      {/* One picture per wave: the browser can move them without drawing them again. */}
      <div className={l.heroWaves} data-drift="out" aria-hidden>
        <svg className={l.waveBack} viewBox="0 0 1440 260" preserveAspectRatio="none">
          <linearGradient id="heroWaveB" x1="0" x2="1">
            <stop offset="0" stopColor="#e3d5f5" />
            <stop offset="1" stopColor="#c9a8ef" />
          </linearGradient>
          <path d="M0 120C240 40 420 200 720 130S1200 40 1440 110V260H0Z" fill="url(#heroWaveB)" />
        </svg>
        <svg className={l.waveFront} viewBox="0 0 1440 260" preserveAspectRatio="none">
          <linearGradient id="heroWaveA" x1="0" x2="1">
            <stop offset="0" stopColor="#7c4db1" />
            <stop offset="1" stopColor="#b48be0" />
          </linearGradient>
          <path d="M0 190C260 120 520 250 780 190S1240 130 1440 180V260H0Z" fill="url(#heroWaveA)" />
        </svg>
      </div>

      <div className={l.heroStage}>
        <div className={cx(styles.heroCopy, l.heroCenter)} data-drift="out">
          <span className={l.laurelBadge}>
            <Laurel />
            <span>
              <strong>Smart QR profile platform</strong>
              <small>For professionals & local businesses</small>
            </span>
            <Laurel flip />
          </span>
          <span className={cx(styles.pill, l.heroPill)}>
            <Sparkles /> {hero.pill}
          </span>
          <h1 id="hero-title" className={l.heroTitle}>
            <span className={l.burst} aria-hidden>
              <i />
              <i />
              <i />
            </span>
            {words.map((word, i) => (
              <Fragment key={i}>
                <span className={l.word} style={stagger(i)}>
                  {word}
                </span>{' '}
              </Fragment>
            ))}
            <br />
            <Mark tone="gold">
              <span className={cx(l.titleLine, l.word)} style={stagger(words.length)}>
                {hero.titleEnd}
              </span>
            </Mark>
          </h1>
          <p>{hero.subtitle}</p>
          <div ref={actionsRef} className={cx(styles.heroActions, l.heroActionsCenter)}>
            {authed ? (
              <Button to={home} size="lg" iconRight={<ArrowRight />}>
                Open Dashboard
              </Button>
            ) : (
              <>
                <Button to="/register" size="lg" icon={<UserRound />} iconRight={<ArrowRight />} className={l.ctaShine}>
                  Personal profile
                </Button>
                <Button to="/register?type=business" variant="outline" size="lg" icon={<Store />} iconRight={<ArrowRight />} className={l.ctaFill}>
                  Business profile
                </Button>
              </>
            )}
          </div>
          <a href="#templates" className={l.browseLink}>
            Browse all templates <ArrowUpRight aria-hidden />
          </a>
          <ul className={l.trustRow}>
            <li>
              <span>
                <ScanLine aria-hidden />
              </span>
              No app needed to scan
            </li>
            <li>
              <span>
                <InfinityIcon aria-hidden />
              </span>
              Your QR never changes
            </li>
            <li>
              <span>
                <Contact aria-hidden />
              </span>
              One-tap Save Contact
            </li>
          </ul>
          {!authed && <p className={l.heroAccountNote}>Personal and business are separate accounts, each with its own login and dashboard.</p>}
        </div>
        <HeroShowcase onScreen={onScreen} />
      </div>
      <HeroFacts />
    </section>
  )
}

// ---------------------------------------------------------------- Marquee

const marqueeItems: { icon: LucideIcon; label: string }[] = [
  { icon: Code2, label: 'Developers' },
  { icon: Handshake, label: 'Consultants' },
  { icon: BriefcaseBusiness, label: 'Freelancers' },
  { icon: Palette, label: 'Creators' },
  { icon: Footprints, label: 'Shoe shops' },
  { icon: Flower2, label: 'Florists' },
  { icon: UtensilsCrossed, label: 'Restaurants & cafés' },
  { icon: Scissors, label: 'Salons' },
  { icon: Gem, label: 'Jewellers' },
  { icon: Croissant, label: 'Bakeries' },
  { icon: Smartphone, label: 'Electronics stores' },
  { icon: Shirt, label: 'Clothing stores' },
]

function Marquee() {
  const row = (hidden: boolean) => (
    <ul className={l.marqueeRow} aria-hidden={hidden || undefined}>
      {marqueeItems.map(({ icon: Icon, label }) => (
        <li key={label}>
          <Icon aria-hidden /> {label}
        </li>
      ))}
    </ul>
  )
  return (
    <div className={l.marquee} role="region" aria-label="Who it's for">
      <span className={l.marqueeLabel}>Made for</span>
      <div className={l.marqueeViewport}>
        <div className={l.marqueeTrack}>
          {row(false)}
          {row(true)}
        </div>
      </div>
    </div>
  )
}

// ---------------------------------------------------------------- Core features

/** Stands still while the card inside leans towards the pointer, so the card cannot slip away from under it. */
function TiltCell({ as: Tag = 'div', index, className, children }: { as?: 'div' | 'li'; index: number; className?: string; children: ReactNode }) {
  const ref = usePointerTilt<HTMLDivElement & HTMLLIElement>()
  return (
    <Tag ref={ref} className={cx(l.tiltCell, className)} data-reveal="" style={stagger(index)}>
      {children}
    </Tag>
  )
}

function CoreFeatures() {
  return (
    <section className={styles.section} id="features" aria-labelledby="features-title">
      <PhotoWall variant="sides" shift={2} />
      <SectionHeading
        id="features-title"
        eyebrow="Core Features"
        title={
          <>
            Everything you need to be <Mark>found</Mark> and remembered
          </>
        }
        subtitle="The essentials behind every personal and business profile."
      />
      <div className={l.coreGrid}>
        {features.slice(0, 4).map((f, i) => (
          <TiltCell key={f.title} index={i}>
            <article className={cx(styles.featureCard, l.coreCard, l.tiltCard)}>
              <Photo src={corePhotos[i]!} className={l.corePhoto} />
              <FeatureIcon icon={f.icon} />
              <h3>{f.title}</h3>
              <p>{f.description}</p>
            </article>
          </TiltCell>
        ))}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- One person, several cards

const roleCards: { icon: LucideIcon; role: string; line: string }[] = [
  { icon: Palette, role: 'Designer', line: 'Portfolio & prices' },
  { icon: Code2, role: 'Developer', line: 'Projects & skills' },
  { icon: BriefcaseBusiness, role: 'Founder', line: 'Company & contact' },
  { icon: MessageSquareText, role: 'Speaker', line: 'Topics & bookings' },
  { icon: Handshake, role: 'Consultant', line: 'Services & calls' },
]

/** The cards open like a fan while scrolling (`--fan`, see scrollEffects.ts). */
function RoleCards() {
  return (
    <section className={styles.section} id="roles" aria-labelledby="roles-title">
      <SectionHeading
        id="roles-title"
        eyebrow="Multiple Profiles"
        title={
          <>
            One you. A card for <Mark>every role</Mark>
          </>
        }
        subtitle="Keep a separate profile for each side of your work, all behind the same QR code."
      />
      <ul className={l.fan} data-fan="">
        {roleCards.map(({ icon: Icon, role, line }, i) => {
          const at = i - (roleCards.length - 1) / 2
          return (
            <li key={role} style={{ '--at': at, '--away': Math.abs(at), zIndex: 5 - Math.abs(at) } as CSSProperties}>
              <div className={l.fanCard}>
                <span className={l.fanTop}>
                  <Icon aria-hidden />
                </span>
                <Photo src={samplePhotos.person} className={l.fanAvatar} />
                <strong>{role}</strong>
                <span className={l.fanLine}>{line}</span>
                <span className={l.fanActions} aria-hidden>
                  <Phone />
                  <MessageCircle />
                  <MapPin />
                </span>
              </div>
            </li>
          )
        })}
      </ul>
      <p className={l.illustrationNote}>Sample cards for illustration.</p>
    </section>
  )
}

// ---------------------------------------------------------------- Personal vs business

function OfferingCard({
  kind,
  icon: Icon,
  data,
  cta,
  index,
}: {
  kind: 'personal' | 'business'
  icon: LucideIcon
  data: (typeof offerings)['personal']
  cta: ReactNode
  index: number
}) {
  const titleId = `offering-${kind}`
  return (
    <article
      className={cx(l.offering, kind === 'business' && l.offeringBusiness)}
      aria-labelledby={titleId}
      data-reveal=""
      style={stagger(index)}
    >
      <div className={l.offeringHead}>
        <span className={l.offeringIcon}>
          <Icon />
        </span>
        <div>
          <h3 id={titleId}>{data.title}</h3>
          <span className={l.offeringTagline}>{data.tagline}</span>
        </div>
      </div>
      <p className={l.offeringDesc}>{data.description}</p>
      <ul className={styles.checkList}>
        {data.points.map((p) => (
          <li key={p}>
            <Check size={16} /> {p}
          </li>
        ))}
      </ul>
      <div className={l.offeringCta}>{cta}</div>
    </article>
  )
}

function PersonalVsBusiness() {
  const { personal, business } = useStartTarget()
  return (
    <section className={styles.section} id="solutions" aria-labelledby="solutions-title">
      <PhotoWall variant="sides" shift={8} />
      <SectionHeading
        id="solutions-title"
        eyebrow="Two Experiences, One Platform"
        title={
          <>
            Built for <Mark>individuals</Mark> and the businesses they run
          </>
        }
        subtitle="Personal and business profiles are separate accounts — each with its own login, dashboard and QR code. Need both? Register each with a different email."
      />
      <div className={l.offeringGrid}>
        <OfferingCard
          kind="personal"
          icon={UserRound}
          data={offerings.personal}
          index={0}
          cta={
            <Button to={personal} variant="outline" iconRight={<ArrowRight />}>
              Create personal profile
            </Button>
          }
        />
        <OfferingCard
          kind="business"
          icon={BriefcaseBusiness}
          data={offerings.business}
          index={1}
          cta={
            <Button to={business} iconRight={<ArrowRight />}>
              Create business profile
            </Button>
          }
        />
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- Story panels

function PhoneMock({ url, children, small }: { url: string; children: ReactNode; small?: boolean }) {
  return (
    <div className={cx(l.phone, small && l.phoneSm)} data-drift={small ? 'through' : undefined} aria-hidden>
      <div className={l.phoneNotch} />
      <div className={l.phoneUrl}>{url}</div>
      <div className={l.phoneBody}>{children}</div>
    </div>
  )
}

function StoryPanel({
  id,
  eyebrow,
  icon: Icon,
  title,
  body,
  points,
  cta,
  visual,
  photo,
  tone,
  reverse,
}: {
  id?: string
  eyebrow: string
  icon: LucideIcon
  title: ReactNode
  body: string
  points: string[]
  cta?: ReactNode
  visual: ReactNode
  /** Behind the phone, softened with the colour of the panel. */
  photo?: string
  tone: 'lavender' | 'gold' | 'mist'
  reverse?: boolean
}) {
  const titleId = useId()
  return (
    <article id={id} className={cx(l.story, reverse && l.storyReverse)} aria-labelledby={titleId} data-reveal="">
      <div className={l.storyCopy}>
        <span className={l.storyEyebrow}>
          <Icon aria-hidden /> {eyebrow}
        </span>
        <h3 id={titleId}>{title}</h3>
        <p>{body}</p>
        <ul className={styles.checkList}>
          {points.map((p) => (
            <li key={p}>
              <Check size={16} /> {p}
            </li>
          ))}
        </ul>
        {cta && <div className={l.storyCta}>{cta}</div>}
      </div>
      <div className={cx(l.storyVisual, l[`storyTone_${tone}`])}>
        {photo && <Photo src={photo} className={l.storyPhoto} />}
        {visual}
      </div>
    </article>
  )
}

function SaveContactVisual() {
  return (
    <div className={l.storyStage}>
      <PhoneMock url="yourdomain.com/p/arjunmehra" small>
        <PhonePersonal />
      </PhoneMock>
      <div className={cx(l.floatCard, l.floatRight)} data-drift="through" aria-hidden>
        <div className={l.floatHead}>
          <span className={l.toastIcon}>
            <BadgeCheck />
          </span>
          <strong>Saved to contacts</strong>
        </div>
        <dl className={l.vcard}>
          <div>
            <dt>Name</dt>
            <dd>{sampleOwner.fullName}</dd>
          </div>
          <div>
            <dt>Mobile</dt>
            <dd>+91 ••••• •••••</dd>
          </div>
          <div>
            <dt>Profile</dt>
            <dd>yourdomain.com/p/…</dd>
          </div>
        </dl>
      </div>
      <div className={cx(l.floatChip, l.floatTopLeft)} data-drift="through" aria-hidden>
        <Smartphone /> Added to home screen
      </div>
    </div>
  )
}

function EnquiryVisual() {
  return (
    <div className={l.storyStage}>
      <PhoneMock url="yourdomain.com/p/bloomandpetal" small>
        <PhoneBusiness />
      </PhoneMock>
      <div className={cx(l.floatCard, l.floatLeft)} data-drift="through" aria-hidden>
        <div className={l.floatHead}>
          <span className={cx(l.toastIcon, l.toastIconGold)}>
            <BellRing />
          </span>
          <strong>New enquiry</strong>
          <span className={l.floatTime}>just now</span>
        </div>
        <p className={l.floatMsg}>“Can you make a wedding bouquet for Saturday?”</p>
        <div className={l.floatActions}>
          <span>
            <MessageCircle /> Reply on WhatsApp
          </span>
        </div>
      </div>
      <div className={cx(l.floatChip, l.floatBottomRight)} data-drift="through" aria-hidden>
        <Navigation /> Directions opened
      </div>
    </div>
  )
}

// Illustrative values only — the dashboard is labelled as sample data.
const sampleWeek = [
  { day: 'Mon', scans: 38, visits: 52 },
  { day: 'Tue', scans: 45, visits: 61 },
  { day: 'Wed', scans: 32, visits: 47 },
  { day: 'Thu', scans: 58, visits: 74 },
  { day: 'Fri', scans: 66, visits: 88 },
  { day: 'Sat', scans: 84, visits: 112 },
  { day: 'Sun', scans: 71, visits: 96 },
]
const sampleActions = [
  { label: 'WhatsApp', icon: MessageCircle, value: 64 },
  { label: 'Directions', icon: Navigation, value: 48 },
  { label: 'Calls', icon: Phone, value: 31 },
  { label: 'Enquiries', icon: MessageSquareText, value: 18 },
]

function AnalyticsDash() {
  const { ref, inView } = useInView<HTMLElement>()
  const max = Math.max(...sampleWeek.map((d) => d.visits))
  const scans = sampleWeek.reduce((a, d) => a + d.scans, 0)
  const visits = sampleWeek.reduce((a, d) => a + d.visits, 0)
  const actions = sampleActions.reduce((a, d) => a + d.value, 0)
  const actionMax = Math.max(...sampleActions.map((a) => a.value))

  return (
    <figure ref={ref} className={cx(l.dash, inView && l.dashLive)} aria-labelledby="analytics-caption">
      <div className={l.dashHead}>
        <span className={l.dashShop}>
          <Photo src={samplePhotos.flowerShop} />
          <span>
            <strong>{sampleBusiness.name}</strong>
            <span>Last 7 days</span>
          </span>
        </span>
        <span className={l.sampleBadge}>Sample data</span>
      </div>
      <div className={l.kpis}>
        <div>
          <span>QR scans</span>
          <strong className={l.kpiGold}>
            <CountUp value={scans} duration={1200} />
          </strong>
        </div>
        <div>
          <span>Profile visits</span>
          <strong>
            <CountUp value={visits} duration={1200} />
          </strong>
        </div>
        <div>
          <span>Actions</span>
          <strong>
            <CountUp value={actions} duration={1200} />
          </strong>
        </div>
      </div>
      <div className={l.chart} aria-hidden>
        {sampleWeek.map((d, i) => (
          <div key={d.day} className={l.chartCol}>
            <div className={l.chartBars}>
              <span className={l.barVisits} style={{ height: `${(d.visits / max) * 100}%`, ...stagger(i) }} />
              <span className={l.barScans} style={{ height: `${(d.scans / max) * 100}%`, ...stagger(i) }} />
            </div>
            <span className={l.chartDay}>{d.day}</span>
          </div>
        ))}
      </div>
      <div className={l.legend} aria-hidden>
        <span>
          <i className={l.legendVisits} /> Profile visits
        </span>
        <span>
          <i className={l.legendScans} /> QR scans
        </span>
      </div>
      <ul className={l.actionList}>
        {sampleActions.map(({ label, icon: Icon, value }, i) => (
          <li key={label}>
            <Icon aria-hidden />
            <span>{label}</span>
            <span className={l.actionTrack}>
              <span style={{ width: `${(value / actionMax) * 100}%`, ...stagger(i) }} />
            </span>
            <strong>{value}</strong>
          </li>
        ))}
      </ul>
      <figcaption id="analytics-caption" className="sr-only">
        Illustrative analytics dashboard with sample numbers showing weekly QR scans, profile visits and visitor actions.
      </figcaption>
    </figure>
  )
}

function Stories() {
  const { personal, business } = useStartTarget()
  return (
    <section className={styles.section} id="stories" aria-labelledby="stories-title">
      <SectionHeading
        id="stories-title"
        eyebrow="Why it works"
        title={
          <>
            Every scan becomes a <Mark>connection</Mark>
          </>
        }
        subtitle="From the first scan to a saved contact, an enquiry or a repeat visit — it all happens in a few taps."
      />
      <div className={l.stories}>
        <StoryPanel
          eyebrow="Personal profiles"
          icon={UserRound}
          title={
            <>
              Your card, <Mark>always</Mark> up to date
            </>
          }
          body="Change your role, number or links whenever you like. Everyone who scans sees the latest version — and the QR you printed keeps working."
          points={[
            'One-tap Save Contact with a ready-made vCard',
            'Add your profile to the home screen like an app',
            'A separate mode for every professional role',
          ]}
          cta={
            <Button to={personal} iconRight={<ArrowRight />}>
              Create personal profile
            </Button>
          }
          visual={<SaveContactVisual />}
          photo={stepPhotos[0]}
          tone="lavender"
        />
        <StoryPanel
          eyebrow="Business profiles"
          icon={Store}
          title={
            <>
              Turn a scan into a <Mark tone="gold">customer</Mark>
            </>
          }
          body="Customers browse your products, services and offers, then call, message on WhatsApp, get directions or send an enquiry — straight from your QR code."
          points={[
            'Product catalog, services and current offers',
            'Call, WhatsApp and directions in one tap',
            'Enquiries collected in your dashboard',
          ]}
          cta={
            <Button to={business} iconRight={<ArrowRight />}>
              Create business profile
            </Button>
          }
          visual={<EnquiryVisual />}
          photo={samplePhotos.flowerShop}
          tone="gold"
          reverse
        />
        <StoryPanel
          id="analytics"
          eyebrow="Analytics"
          icon={TrendingUp}
          title={
            <>
              Know what’s <Mark>working</Mark>
            </>
          }
          body="See how people find and use your business profile — without compromising their privacy. No visitor IP addresses are stored."
          points={analyticsPoints.map((p) => `${p.title}: ${p.description}`)}
          visual={<AnalyticsDash />}
          tone="mist"
        />
      </div>
      <p className={l.illustrationNote}>Sample person, shop and numbers for illustration.</p>
    </section>
  )
}

// ---------------------------------------------------------------- Categories

const categoryIcons: Record<BusinessCategoryKey, LucideIcon> = {
  footwear: Footprints,
  flowers: Flower2,
  clothing: Shirt,
  restaurants: UtensilsCrossed,
  jewellery: Gem,
  beauty: Scissors,
  electronics: Smartphone,
  bakeries: Croissant,
  grocery: ShoppingBasket,
  other: Store,
}

function BusinessCategories() {
  return (
    <section className={styles.section} id="categories" aria-labelledby="categories-title">
      <SectionHeading
        id="categories-title"
        eyebrow="Business Categories"
        title={
          <>
            A storefront that fits <Mark>your trade</Mark>
          </>
        }
        subtitle="Category-aware profiles help each business show exactly what its customers look for."
      />
      <ul className={l.categoryGrid}>
        {businessCategories.map((c, i) => {
          const Icon = categoryIcons[c.key]
          return (
            <TiltCell key={c.key} as="li" index={i % 5} className={l.categoryCell}>
              <div className={cx(l.category, l.tiltCard)}>
                <Photo src={categoryPhotos[c.key]} className={l.categoryPhoto} />
                <span className={l.categoryIcon}>
                  <Icon aria-hidden />
                </span>
                <strong>{c.name}</strong>
                <span>{c.blurb}</span>
              </div>
            </TiltCell>
          )
        })}
      </ul>
    </section>
  )
}

// ---------------------------------------------------------------- How it works

const stepIcons: LucideIcon[] = [UserRound, QrCode, ScanLine]

/** What happens in a step, played every time it comes into view. */
function StepScene({ step }: { step: number }) {
  const { ref, inView } = useInView<HTMLDivElement>({ replay: true })
  return (
    <div ref={ref} className={cx(l.scene, inView && l.sceneLive)} aria-hidden>
      <Photo src={stepPhotos[step]!} className={l.scenePhoto} />
      {step === 0 && (
        <div className={l.sceneForm}>
          <Photo src={samplePhotos.person} className={l.sceneAvatar} />
          <span className={l.sceneField}>
            <span className={l.sceneTyped}>{sampleOwner.fullName}</span>
          </span>
          <span className={l.sceneField}>
            <span className={cx(l.sceneTyped, l.sceneTyped2)}>{sampleModes[0]!.designation}</span>
          </span>
          <span className={l.sceneDone}>
            <Check />
          </span>
        </div>
      )}
      {step === 1 && (
        <div className={l.sceneQr}>
          <DecorativeQr size={108} building={inView} />
          <span className={l.sceneTag}>
            <BadgeCheck /> Yours for good
          </span>
        </div>
      )}
      {step === 2 && (
        <div className={l.scenePhone}>
          <span className={l.sceneScan}>
            <QrCode />
          </span>
          <span className={l.scenePage}>
            <Photo src={samplePhotos.person} className={l.sceneAvatar} />
            <strong>{sampleOwner.fullName}</strong>
            <span className={l.sceneSave}>
              <Contact /> Save
            </span>
          </span>
        </div>
      )}
    </div>
  )
}

function HowItWorks() {
  return (
    <section className={styles.section} id="how-it-works" aria-labelledby="how-title">
      <SectionHeading
        id="how-title"
        eyebrow="How It Works"
        title={
          <>
            Live in <Mark>three</Mark> simple steps
          </>
        }
      />
      <ol className={l.steps} data-reveal="group">
        {landingSteps.map((s, i) => {
          const Icon = stepIcons[i] ?? Check
          return (
            <li key={s.title} className={l.step} style={stagger(i + 1)} data-step="">
              <StepScene step={i} />
              <div className={l.stepTop}>
                <span className={l.stepIcon}>
                  <Icon aria-hidden />
                </span>
                <span className={l.stepNum} aria-hidden>
                  0{i + 1}
                </span>
              </div>
              <h3>
                <span className="sr-only">Step {i + 1}: </span>
                {s.title}
              </h3>
              <p>{s.description}</p>
            </li>
          )
        })}
      </ol>
      <p className={l.illustrationNote}>Sample profile for illustration.</p>
    </section>
  )
}

// ---------------------------------------------------------------- Live QR experience

function PhonePersonal() {
  const mode = sampleModes[0]!
  return (
    <div className={l.screen}>
      <div className={l.screenHero}>
        <Photo src={samplePhotos.person} className={cx(l.screenCover, l.screenPerson)} />
        <strong>{sampleOwner.fullName}</strong>
        <span>
          {mode.designation}
          {mode.companyName ? ` · ${mode.companyName}` : ''}
        </span>
      </div>
      <div className={l.screenChips}>
        {sampleModes.map((m, i) => (
          <span key={m.id} className={i === 0 ? l.screenChipActive : undefined}>
            {m.modeName}
          </span>
        ))}
      </div>
      <div className={l.screenSkills}>
        {mode.skills.slice(0, 5).map((s) => (
          <span key={s.name}>{s.name}</span>
        ))}
      </div>
      <div className={l.screenActions}>
        <span className={l.screenPrimary}>
          <Contact /> Save Contact
        </span>
        <span>
          <Smartphone /> Add to Home
        </span>
      </div>
    </div>
  )
}

function PhoneBusiness() {
  return (
    <div className={l.screen}>
      <div className={cx(l.screenHero, l.screenHeroBusiness)}>
        <Photo src={samplePhotos.flowerShop} className={l.screenCover} />
        <strong>{sampleBusiness.name}</strong>
        <span>
          {sampleBusiness.category} · <MapPin /> {sampleBusiness.area}
        </span>
      </div>
      <div className={l.offerChip}>
        <Tag /> {sampleBusiness.offer}
      </div>
      <div className={l.screenProducts}>
        {sampleBusiness.products.map((p) => (
          <div key={p.name} className={l.productTile}>
            <Photo src={p.photo} />
            <span>{p.name}</span>
          </div>
        ))}
      </div>
      <div className={l.screenActionsGrid}>
        <span>
          <Phone /> Call
        </span>
        <span>
          <MessageCircle /> WhatsApp
        </span>
        <span>
          <Navigation /> Directions
        </span>
      </div>
      <span className={cx(l.screenPrimary, l.screenEnquire)}>
        <MessageSquareText /> Send enquiry
      </span>
    </div>
  )
}

function LiveQrExperience() {
  const [view, setView] = useState<'personal' | 'business'>('personal')
  const { ref: scanRef, inView: scanning } = useInView<HTMLDivElement>({ replay: true })
  const tabsRef = useSlidingPill<HTMLDivElement>()
  const baseId = useId()
  const tabs = [
    { key: 'personal' as const, label: 'Personal profile', icon: UserRound },
    { key: 'business' as const, label: 'Business profile', icon: Store },
  ]
  return (
    <section className={styles.section} id="live-demo" aria-labelledby="live-title">
      <PhotoWall variant="sides" shift={4} />
      <SectionHeading
        id="live-title"
        eyebrow="Live QR Experience"
        title={
          <>
            Scan. Open. <Mark>Connect.</Mark>
          </>
        }
        subtitle="Here’s what people see the moment they point their camera at your QR code."
      />
      <div ref={tabsRef} className={l.liveTabs} role="tablist" aria-label="Choose a profile type to preview">
        {tabs.map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            type="button"
            role="tab"
            id={`${baseId}-tab-${key}`}
            aria-selected={view === key}
            aria-controls={`${baseId}-panel`}
            className={cx(l.liveTab, view === key && l.liveTabActive)}
            onClick={() => setView(key)}
          >
            <Icon aria-hidden /> {label}
          </button>
        ))}
      </div>

      <div className={l.liveStage} data-reveal="group">
        <div className={l.scanCard} aria-hidden>
          <div ref={scanRef} className={l.scanFrame}>
            {/* A new code builds itself every time the section comes into view or another profile is chosen. */}
            <Fragment key={view}>
              <DecorativeQr size={150} building={scanning} />
              {scanning && <span className={l.scanLine} />}
            </Fragment>
          </div>
          <span className={l.scanLabel}>
            <ScanLine /> Point any phone camera
          </span>
        </div>

        <div className={l.flowArrow} aria-hidden>
          <ArrowRight />
        </div>

        <div
          className={l.phone}
          role="tabpanel"
          id={`${baseId}-panel`}
          aria-labelledby={`${baseId}-tab-${view}`}
        >
          <div className={l.phoneNotch} aria-hidden />
          <div className={l.phoneUrl} aria-hidden>
            yourdomain.com/p/{view === 'personal' ? 'arjunmehra' : 'bloomandpetal'}
          </div>
          <PhoneGlass page={view} className={l.phoneBody}>
            {view === 'personal' ? <PhonePersonal /> : <PhoneBusiness />}
          </PhoneGlass>
        </div>
      </div>
      <p className={l.illustrationNote}>Sample profiles for illustration. Your real QR code is generated in your dashboard.</p>
    </section>
  )
}

// ---------------------------------------------------------------- Templates (existing carousel)

function TemplateCarousel() {
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

  const cardWidth = () => {
    const track = trackRef.current
    const first = track?.firstElementChild as HTMLElement | null
    return first ? first.offsetWidth + 18 : 1
  }

  const onScroll = useCallback(() => {
    const track = trackRef.current
    if (!track) return
    setIndex(Math.min(templates.length - 1, Math.round(track.scrollLeft / cardWidth())))
  }, [])

  useEffect(() => {
    const track = trackRef.current
    track?.addEventListener('scroll', onScroll, { passive: true })
    return () => track?.removeEventListener('scroll', onScroll)
  }, [onScroll])

  const scrollTo = (i: number) => {
    const clamped = Math.max(0, Math.min(templates.length - 1, i))
    trackRef.current?.scrollTo({ left: clamped * cardWidth(), behavior: 'smooth' })
    setIndex(clamped)
  }

  return (
    <section className={styles.section} id="templates" aria-labelledby="templates-title">
      <SectionHeading
        id="templates-title"
        eyebrow="Profile Templates"
        title={
          <>
            Premium templates for <Mark>personal</Mark> profiles
          </>
        }
        subtitle="Modern glassmorphism resume templates — choose a different look for each professional mode."
      />
      <div className={styles.carousel} data-reveal="">
        <button
          type="button"
          className={`${styles.carouselNav} ${styles.prev}`}
          onClick={() => scrollTo(index - 1)}
          disabled={index === 0}
          aria-label="Previous templates"
        >
          <ChevronLeft />
        </button>
        <div className={styles.carouselTrack} ref={trackRef}>
          {templates.map((t, i) => {
            const mode = { ...sampleModes[i % sampleModes.length]!, templateKey: t.key }
            return (
              <figure key={t.key} className={styles.templateCard} style={{ margin: 0 }}>
                <div className={styles.templateFrame}>
                  <TemplateThumbnail
                    templateKey={t.key}
                    fullName={sampleOwner.fullName}
                    photoUrl={sampleOwner.photoUrl}
                    permanentUrl={sampleOwner.permanentUrl}
                    mode={mode}
                    height={300}
                  />
                </div>
                <figcaption className={styles.templateName}>{t.name}</figcaption>
              </figure>
            )
          })}
        </div>
        <button
          type="button"
          className={`${styles.carouselNav} ${styles.next}`}
          onClick={() => scrollTo(index + 1)}
          disabled={index >= templates.length - 1}
          aria-label="Next templates"
        >
          <ChevronRight />
        </button>
      </div>
      <div className={styles.dots}>
        {templates.map((t, i) => (
          <button
            key={t.key}
            type="button"
            className={i === index ? styles.dotActive : undefined}
            onClick={() => scrollTo(i)}
            aria-label={`Show ${t.name} template`}
            aria-current={i === index}
          />
        ))}
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- Pricing

function Pricing() {
  return (
    <section className={styles.section} id="pricing" aria-labelledby="pricing-title">
      <PhotoWall variant="sides" shift={10} />
      <SectionHeading
        id="pricing-title"
        eyebrow="Pricing"
        title={
          <>
            Simple plans that <Mark>grow</Mark> with you
          </>
        }
        subtitle="Start free. Upgrade when you need more profiles and premium templates. Your QR code never changes."
      />
      <PlanGrid comparison />
    </section>
  )
}

// ---------------------------------------------------------------- Testimonials (placeholders)

function Testimonials() {
  return (
    <section className={styles.section} id="testimonials" aria-labelledby="testimonials-title">
      <SectionHeading
        id="testimonials-title"
        eyebrow="Testimonials"
        title="Stories from our community"
        subtitle="Real reviews from people and businesses using the platform will appear here."
      />
      <ul className={l.testimonials}>
        {testimonialPlaceholders.map((t, i) => (
          <li key={i} className={l.testimonial} data-reveal="" style={stagger(i)}>
            <div className={l.testimonialTop}>
              <Quote aria-hidden />
              <span className={l.placeholderBadge}>Placeholder</span>
            </div>
            <p>Customer review coming soon. This space is reserved for a genuine, verified review.</p>
            <div className={l.testimonialFoot}>
              <span className={l.testimonialAvatar} aria-hidden>
                {t.audience.startsWith('Business') ? <Store /> : <UserRound />}
              </span>
              <div>
                <strong>{t.role}</strong>
                <span>{t.audience}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

// ---------------------------------------------------------------- FAQ

function Faq() {
  return (
    <section className={cx(styles.section, styles.narrow)} id="faq" aria-labelledby="faq-title">
      <PhotoWall variant="sides" shift={6} />
      <SectionHeading id="faq-title" eyebrow="FAQ" title="Frequently asked questions" />
      <div data-reveal="">
        <FaqList items={homeFaq} />
      </div>
    </section>
  )
}

// ---------------------------------------------------------------- Mobile sticky CTA

/** Small-screen bar that keeps the main actions one tap away once the hero has scrolled out of view. */
function MobileStickyCta() {
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const onScroll = () => {
      const nearBottom = window.innerHeight + window.scrollY > document.documentElement.scrollHeight - 700
      setVisible(window.scrollY > 560 && !nearBottom)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  return <AnimatePresence>{visible && <StickyCta key="cta" />}</AnimatePresence>
}

function StickyCta() {
  const { authed, home } = useStartTarget()
  const { ref, leaving } = useLeaving<HTMLDivElement>()
  return (
    <div ref={ref} className={l.stickyCta} data-leaving={leaving || undefined} inert={leaving} role="region" aria-label="Get started">
      {authed ? (
        <Button to={home} size="sm" fullWidth iconRight={<ArrowRight />}>
          Open Dashboard
        </Button>
      ) : (
        <>
          <Button to="/register" size="sm" icon={<UserRound />}>
            Personal
          </Button>
          <Button to="/register?type=business" size="sm" variant="outline" icon={<Store />}>
            Business
          </Button>
        </>
      )}
    </div>
  )
}

export default function HomePage() {
  const rootRef = useRef<HTMLDivElement>(null)
  useRevealOnScroll(rootRef, l.revealReady!)
  useScrollEffects(rootRef)
  return (
    <div ref={rootRef} className={l.page}>
      <ScrollProgress />
      <Hero />
      <Marquee />
      <CoreFeatures />
      <RoleCards />
      <PersonalVsBusiness />
      <Stories />
      <BusinessCategories />
      <HowItWorks />
      <LiveQrExperience />
      <TemplateCarousel />
      <Pricing />
      <Testimonials />
      <Faq />
      <div>
        <CtaBanner
          title="Create your digital identity today"
          subtitle="Launch a personal profile or a business storefront — each with its own account and a permanent QR code that never needs reprinting."
          secondary={{ label: 'View pricing', to: '/pricing' }}
          visual={<TurningCard />}
        />
      </div>
      <MobileStickyCta />
    </div>
  )
}
