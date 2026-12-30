import { useState, type ReactNode } from 'react'
import { StyleSheet, View, type ViewStyle } from 'react-native'
import { Image } from 'expo-image'
import { BrandIcon } from '@/components/ui/BrandIcon'
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderKanban,
  Gem,
  Globe,
  GraduationCap,
  Layers,
  Lightbulb,
  Mail,
  MapPin,
  Phone,
  Share2,
  Sparkles,
  Trophy,
  UserRound,
  type LucideIcon,
} from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { deriveResumeData, type ResumeData } from '@/lib/resume'
import { initials } from '@/lib/format'
import { iconFor } from '@/lib/skillIcon'
import { assetUrl, mailHref, telHref } from '@/lib/url'
import { fonts } from '@/theme'
import type { PublicMode } from '@/types/api'
import { getCardTheme, type CardPalette, type CardTheme } from './cardThemes'
import { T, Tap, type LinkMeta } from './kit'
import { mapsHref, whatsappHref, yearsOfExperience } from './view'

export interface ProfileCardProps {
  fullName: string
  photoUrl: string | null
  permanentUrl: string
  mode: PublicMode
  /** Overrides mode.templateKey (gallery previews). */
  templateKey?: string
  /** Space for the phone's status bar. */
  topInset?: number
  onBack?: () => void
  /** Opens the mode chooser (shown as the mode chip). */
  onChangeMode?: () => void
  onShare?: () => void
  onViewResume?: () => void
}

interface Quick {
  key: string
  label: string
  href: string
  meta?: LinkMeta
  icon: (color: string) => ReactNode
}

/** Mobile-first digital profile card: the screen viewers land on after scanning the QR code. */
export function ProfileCard(props: ProfileCardProps) {
  const { permanentUrl, mode } = props
  const theme = getCardTheme(props.templateKey ?? mode.templateKey)
  const p = theme.palette
  const d = deriveResumeData(mode, permanentUrl)
  const { phone, email, location } = mode.contact
  const linkedIn = d.socialLinks.find((l) => l.platform === 'LinkedIn')

  const quick: Quick[] = []
  if (phone) quick.push({ key: 'phone', label: 'Call', href: telHref(phone), icon: (c) => <Phone size={21} color={c} /> })
  if (email) quick.push({ key: 'email', label: 'Email', href: mailHref(email), icon: (c) => <Mail size={21} color={c} /> })
  const wa = whatsappHref(mode)
  if (wa) quick.push({ key: 'whatsapp', label: 'WhatsApp', href: wa, icon: (c) => <BrandIcon platform="WhatsApp" size={21} color={c} /> })
  if (linkedIn) quick.push({ key: 'linkedin', label: 'LinkedIn', href: linkedIn.href, meta: { social: 'LinkedIn' }, icon: (c) => <BrandIcon platform="LinkedIn" size={19} color={c} /> })
  else if (location) quick.push({ key: 'location', label: 'Location', href: mapsHref(location), icon: (c) => <MapPin size={21} color={c} /> })

  // Neon Tech shows the first skills as chips above the stats, so the section lists the rest.
  const sectionSkills = theme.stats ? mode.skills.slice(4) : mode.skills
  const years = yearsOfExperience(mode)
  const stats = [
    years > 0 && { value: `${years}+`, label: 'Years Exp.' },
    mode.projects.length > 0 && { value: String(mode.projects.length), label: 'Projects' },
    mode.skills.length > 0 && { value: String(mode.skills.length), label: 'Skills' },
    mode.certifications.length > 0 && { value: String(mode.certifications.length), label: 'Certifications' },
  ]
    .filter((s) => !!s)
    .slice(0, 3)

  const highlights = [
    mode.businessName && `${mode.businessName}${mode.industry ? ` — ${mode.industry}` : ''}`,
    !mode.businessName && mode.industry && `Industry: ${mode.industry}`,
    d.businessDescription,
  ].filter((s): s is string => !!s)

  const asTiles = theme.skills === 'tiles'
  const chipSkills = asTiles ? sectionSkills.slice(8) : sectionSkills
  const section: ViewStyle =
    theme.key === 'minimal'
      ? { paddingHorizontal: 4, paddingTop: 4, paddingBottom: 14, borderBottomWidth: 1, borderBottomColor: '#efefef' }
      : { padding: 14, borderRadius: 16, backgroundColor: p.panel, borderWidth: 1, borderColor: p.panelBorder }
  const S = (icon: LucideIcon, title: string, children: ReactNode, key?: string) => (
    <Section key={key ?? title} icon={icon} title={title} p={p} style={section}>
      {children}
    </Section>
  )

  return (
    <View style={{ flexGrow: 1, backgroundColor: p.bg, backgroundImage: p.bgImage }} accessibilityLabel={`${props.fullName} – ${mode.modeName}`}>
      <Hero {...props} theme={theme} d={d} />

      {theme.hero !== 'classic' && theme.hero !== 'split' && quick.length > 0 && (
        <View style={styles.quick}>
          {quick.map((q, i) => {
            const blue = theme.key === 'gradient-glass' && i === quick.length - 1
            const green = theme.key === 'creative-portfolio' && i === 2
            return (
              <Tap key={q.key} href={q.href} meta={q.meta} label={q.label} style={[styles.quickBtn, { backgroundColor: blue ? '#2563eb' : p.quickBg, borderColor: p.quickBorder }]}>
                {q.icon(green ? '#16a34a' : p.quickFg)}
              </Tap>
            )
          })}
        </View>
      )}

      {theme.hero === 'classic' && (phone || email || location) && (
        <View style={styles.contactTiles}>
          {phone && <ContactTile icon={Phone} text={phone} href={telHref(phone)} p={p} />}
          {email && <ContactTile icon={Mail} text={email} href={mailHref(email)} p={p} />}
          {location && <ContactTile icon={MapPin} text={location} p={p} />}
        </View>
      )}

      {theme.stats && stats.length > 0 && (
        <View style={{ gap: 12, paddingHorizontal: 20, paddingTop: 14, paddingBottom: 4 }}>
          {mode.skills.length > 0 && (
            <View style={[styles.wrap, { justifyContent: 'center', gap: 8 }]}>
              {mode.skills.slice(0, 4).map((s) => (
                <View key={s.name} style={{ borderWidth: 1, borderColor: p.accent, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 }}>
                  <T f={fonts.semibold} s={12.5} c={p.text}>
                    {s.name}
                  </T>
                </View>
              ))}
            </View>
          )}
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {stats.map((s) => (
              <View key={s.label} style={{ flex: 1, alignItems: 'center', paddingVertical: 10, borderRadius: 12, borderWidth: 1, borderColor: p.panelBorder, backgroundColor: p.panel }}>
                <T f={fonts.heavy} s={21} c={p.text} lh={1.25}>
                  {s.value}
                </T>
                <T f={fonts.regular} s={11.5} c={p.muted}>
                  {s.label}
                </T>
              </View>
            ))}
          </View>
        </View>
      )}

      <View style={styles.body}>
        {d.summary && S(UserRound, 'About', <Body p={p}>{d.summary}</Body>)}

        {highlights.length > 0 && S(BadgeCheck, 'Business Highlights', <Bullets items={highlights} p={p} />)}

        {sectionSkills.length > 0 &&
          S(
            Lightbulb,
            mode.modeType === 'Entrepreneur' ? 'Expertise' : asTiles ? 'Skills' : 'Key Skills',
            <>
              {asTiles && <Tiles items={sectionSkills.slice(0, 8).map((s) => ({ name: s.name, icon: iconFor(s.name, s.category) }))} p={p} />}
              {chipSkills.length > 0 && (
                <View style={[styles.wrap, { gap: 7, marginTop: asTiles ? 8 : 2 }]}>
                  {chipSkills.map((s) => (
                    <View
                      key={`${s.category}-${s.name}`}
                      style={{ backgroundColor: p.chipBg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, borderWidth: p.chipBorder ? 1 : 0, borderColor: p.chipBorder }}
                    >
                      <T f={fonts.semibold} s={12.5} c={p.chipText}>
                        {s.name}
                      </T>
                    </View>
                  ))}
                </View>
              )}
            </>,
          )}

        {mode.services.length > 0 &&
          S(
            Layers,
            mode.modeType === 'Entrepreneur' ? 'Products & Services' : 'Services',
            theme.serviceTiles ? (
              <Tiles items={mode.services.map((s) => ({ name: s.name, icon: iconFor(s.name) }))} p={p} />
            ) : (
              <Bullets items={mode.services.map((s) => ({ strong: s.name, rest: s.description }))} p={p} />
            ),
          )}

        {d.experiences.length > 0 &&
          S(
            Briefcase,
            'Experience',
            <View style={{ gap: 14, paddingLeft: 16, borderLeftWidth: 2, borderLeftColor: p.divider, marginLeft: 5 }}>
              {d.experiences.map((w, i) => (
                <View key={i}>
                  <View style={{ position: 'absolute', left: -22, top: 5, width: 10, height: 10, borderRadius: 5, backgroundColor: p.accent }} />
                  <T f={fonts.bold} s={13.5} c={p.text}>
                    {w.title} – {w.company}
                  </T>
                  {!!w.dateRange && <Meta p={p}>{w.dateRange}</Meta>}
                  {w.bullets.length > 0 && <Bullets items={w.bullets} p={p} small />}
                </View>
              ))}
            </View>,
          )}

        {d.projects.length > 0 &&
          S(FolderKanban, theme.key === 'neon-tech' ? 'Featured Project' : theme.key === 'creative-portfolio' ? 'Portfolio' : 'Key Projects', <Projects theme={theme} d={d} />)}

        {d.achievements.length > 0 &&
          S(Trophy, theme.key === 'elegant-white' ? 'Client Impact' : 'Key Achievements', <Bullets items={d.achievements.map((a) => ({ plain: a.title, rest: a.description }))} p={p} />)}

        {d.educations.length > 0 &&
          S(
            GraduationCap,
            'Education',
            <View style={{ gap: 8 }}>
              {d.educations.map((e, i) => (
                <Pair key={i} title={e.degree} note={[e.institution, e.years].filter(Boolean).join(' · ')} p={p} />
              ))}
            </View>,
          )}

        {d.certifications.length > 0 &&
          S(
            Award,
            'Certifications',
            <View style={{ gap: 8 }}>
              {d.certifications.map((c, i) => (
                <Pair key={i} title={c.name} note={[c.issuer, c.dateLabel].filter(Boolean).join(' · ')} href={c.href} p={p} />
              ))}
            </View>,
          )}

        {d.customSections.map((c, i) => S(Gem, c.title, <Body p={p}>{c.content}</Body>, `custom-${i}`))}

        {d.details.some((x) => x.href) &&
          S(
            Globe,
            'Links',
            <View style={{ gap: 8 }}>
              {d.details
                .filter((x) => x.href)
                .map((x) => (
                  <View key={x.label}>
                    <Meta p={p}>{x.label}</Meta>
                    <Tap href={x.href} meta={x.label === 'GitHub' ? { social: 'GitHub' } : { action: 'website' }} label={x.value}>
                      <T f={fonts.semibold} s={13.5} c={p.link}>
                        {x.value}
                      </T>
                    </Tap>
                  </View>
                ))}
            </View>,
          )}

        {d.socialLinks.length > 0 && (
          <View style={[styles.wrap, { justifyContent: 'center', gap: 12, paddingTop: 4 }]}>
            {d.socialLinks.map((l) => (
              <Tap key={l.platform} href={l.href} meta={{ social: l.platform }} label={l.label} style={[styles.social, { backgroundColor: p.iconBg, borderColor: p.panelBorder }]}>
                <BrandIcon platform={l.platform} size={18} color={theme.dark ? p.iconFg : p.accent} />
              </Tap>
            ))}
          </View>
        )}

        {props.onViewResume && (
          <Press onPress={props.onViewResume} accessibilityLabel="View full resume" style={[styles.resume, { borderColor: p.btn2Border }]}>
            <FileText size={17} color={theme.dark ? p.text : p.accent} />
            <T f={fonts.bold} s={13.5} c={p.text}>
              View full resume
            </T>
          </Press>
        )}
        {d.profileUrlLabel && (
          <T f={fonts.regular} s={11.5} c={p.muted} a="center">
            {d.profileUrlLabel}
          </T>
        )}
      </View>
    </View>
  )
}

function Hero({ fullName, photoUrl, mode, theme, d, topInset = 0, onBack, onChangeMode, onShare }: ProfileCardProps & { theme: CardTheme; d: ResumeData }) {
  const p = theme.palette
  const [failed, setFailed] = useState(false)
  const src = assetUrl(photoUrl)
  const photo = (style: { width: number | `${number}%`; height: number | `${number}%`; borderRadius: number }, textSize: number) =>
    src && !failed ? (
      <Image source={{ uri: src }} style={style} contentFit="cover" transition={200} accessibilityLabel={fullName} onError={() => setFailed(true)} />
    ) : (
      <View style={[style, { alignItems: 'center', justifyContent: 'center', backgroundColor: p.accent }]} accessible accessibilityLabel={fullName}>
        <T f={fonts.heavy} s={textSize} c={p.onAccent}>
          {initials(fullName) || '?'}
        </T>
      </View>
    )

  const split = theme.hero === 'split'
  const nameFont = theme.key === 'elegant-white' ? fonts.serif : fonts.heavy
  const identity = (
    <View style={{ minWidth: 0, flexShrink: 1 }}>
      <T heading f={nameFont} s={split ? 22 : 25} c={split ? '#ffffff' : p.text} lh={1.16} ls={-0.4}>
        {fullName}
      </T>
      <T f={fonts.regular} s={15} c={split ? 'rgba(255,255,255,0.8)' : p.muted} style={{ marginTop: 4 }}>
        {mode.designation ?? mode.modeName}
      </T>
      {(mode.companyName || mode.businessName) && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 }}>
          <Building2 size={15} color={split ? '#f5c542' : p.accent} />
          <T f={fonts.semibold} s={13.5} c={split ? '#ffffff' : p.text} style={{ flexShrink: 1 }}>
            {mode.companyName ?? mode.businessName}
          </T>
        </View>
      )}
    </View>
  )

  const topBar = (onBack || onChangeMode || onShare) && (
    <View style={styles.topBar}>
      {onBack && (
        <Press onPress={onBack} accessibilityLabel="Back" style={[styles.round, { backgroundColor: p.quickBg, borderWidth: 1, borderColor: p.quickBorder }]}>
          <ArrowLeft size={18} color={p.quickFg} />
        </Press>
      )}
      <View style={{ flex: 1, alignItems: 'flex-start' }}>
        {onChangeMode && (
          <Press onPress={onChangeMode} accessibilityLabel={`Change profile mode (current: ${mode.modeName})`} style={[styles.modeChip, { backgroundColor: p.quickBg, borderColor: p.quickBorder }]}>
            <Sparkles size={15} color={p.quickFg} />
            <T f={fonts.bold} s={13} c={p.quickFg} n={1} style={{ flexShrink: 1 }}>
              {mode.modeName}
            </T>
            <ChevronDown size={15} color={p.quickFg} />
          </Press>
        )}
      </View>
      {onShare && (
        <Press onPress={onShare} accessibilityLabel="Share profile" style={[styles.round, { backgroundColor: p.accent }]}>
          <Share2 size={17} color={p.onAccent} />
        </Press>
      )}
    </View>
  )

  if (split) {
    const website = d.contact.find((c) => c.kind === 'website')
    return (
      <View style={{ flexDirection: 'row', minHeight: 230 + topInset }}>
        <View style={{ width: '42%', backgroundColor: '#dbe2ee' }}>{photo({ width: '100%', height: '100%', borderRadius: 0 }, 44)}</View>
        <View style={{ width: '58%', backgroundColor: '#0f1f3d', paddingHorizontal: 16, paddingBottom: 18, paddingTop: topInset + 64, gap: 14 }}>
          {identity}
          <View style={{ gap: 8 }}>
            {mode.contact.phone && <SplitContact icon={Phone} text={mode.contact.phone} href={telHref(mode.contact.phone)} />}
            {mode.contact.email && <SplitContact icon={Mail} text={mode.contact.email} href={mailHref(mode.contact.email)} />}
            {website && <SplitContact icon={Globe} text={website.value} href={website.href} meta={{ action: 'website' }} />}
            {mode.contact.location && <SplitContact icon={MapPin} text={mode.contact.location} />}
          </View>
        </View>
        {topBar && <View style={{ position: 'absolute', left: 12, right: 12, top: topInset + 12 }}>{topBar}</View>}
      </View>
    )
  }

  if (theme.hero === 'classic')
    return (
      <View style={{ paddingHorizontal: 16, paddingTop: topInset + 16, paddingBottom: 4 }}>
        {topBar}
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ zIndex: 1, borderRadius: 18, boxShadow: '0 14px 30px -14px rgba(20, 40, 90, 0.6)' }}>{photo({ width: 122, height: 146, borderRadius: 18 }, 40)}</View>
          <View style={styles.classicName}>{identity}</View>
        </View>
      </View>
    )

  const cover = theme.hero === 'cover'
  const right = theme.hero === 'right'
  return (
    <View style={{ paddingHorizontal: 20, paddingTop: topInset + (cover ? 16 : 20), paddingBottom: 6 }}>
      {cover && <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 130 + topInset, backgroundImage: p.coverImage }} />}
      {topBar}
      <View style={{ flexDirection: right ? 'row-reverse' : 'row', alignItems: cover ? 'flex-end' : 'center', justifyContent: right ? 'space-between' : undefined, gap: 16, marginTop: cover ? (topBar ? 20 : 56) : 0 }}>
        <View style={{ padding: 3, borderRadius: 60, backgroundColor: p.ring, backgroundImage: p.ringImage }}>{photo({ width: 92, height: 92, borderRadius: 46 }, 30)}</View>
        {identity}
      </View>
    </View>
  )
}

const SplitContact = ({ icon: Icon, text, href, meta }: { icon: LucideIcon; text: string; href?: string; meta?: LinkMeta }) => (
  <Tap href={href} meta={meta} label={text} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
    <Icon size={15} color="#f5c542" />
    <T f={fonts.regular} s={12.5} c="#ffffff" style={{ flex: 1 }}>
      {text}
    </T>
  </Tap>
)

const ContactTile = ({ icon: Icon, text, href, p }: { icon: LucideIcon; text: string; href?: string; p: CardPalette }) => (
  <Tap href={href} label={text} style={{ flex: 1, alignItems: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 6, borderRadius: 14, borderWidth: 1, borderColor: p.panelBorder, backgroundColor: p.panel }}>
    <Icon size={20} color={p.accent} />
    <T f={fonts.regular} s={11.5} c={p.text} a="center">
      {text}
    </T>
  </Tap>
)

function Section({ icon: Icon, title, p, style, children }: { icon: LucideIcon; title: string; p: CardPalette; style: ViewStyle; children: ReactNode }) {
  return (
    <View style={style}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <Icon size={18} color={p.sectionIcon} />
        <T heading f={fonts.heavy} s={15.5} c={p.text} style={{ flex: 1 }}>
          {title}
        </T>
      </View>
      {children}
    </View>
  )
}

const Body = ({ p, children }: { p: CardPalette; children: ReactNode }) => (
  <T f={fonts.regular} s={13.5} c={p.muted} lh={1.6}>
    {children}
  </T>
)

const Meta = ({ p, children }: { p: CardPalette; children: ReactNode }) => (
  <T f={fonts.regular} s={12.5} c={p.muted}>
    {children}
  </T>
)

type Bullet = string | { strong?: string; plain?: string; rest?: string | null }

function Bullets({ items, p, small = false }: { items: Bullet[]; p: CardPalette; small?: boolean }) {
  const size = small ? 12.5 : 13.5
  return (
    <View style={{ gap: 5, marginTop: small ? 4 : 0 }}>
      {items.map((item, i) => {
        const b = typeof item === 'string' ? { plain: item, rest: null, strong: undefined } : item
        return (
          <View key={i} style={{ flexDirection: 'row', gap: 9 }}>
            <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: p.accent, marginTop: size * 0.52 }} />
            <T f={fonts.regular} s={size} c={small ? p.muted : p.text} style={{ flex: 1 }}>
              {b.strong ? <T f={fonts.bold} s={size} c={p.text}>{b.strong}</T> : b.plain}
              {b.rest ? <T f={fonts.regular} s={size - 1} c={p.muted}>{` — ${b.rest}`}</T> : null}
            </T>
          </View>
        )
      })}
    </View>
  )
}

function Tiles({ items, p }: { items: { name: string; icon: LucideIcon }[]; p: CardPalette }) {
  return (
    <View style={[styles.wrap, { gap: 8 }]}>
      {items.map((t, i) => (
        <View key={`${t.name}-${i}`} style={[styles.tile, { backgroundColor: p.iconBg, borderColor: p.panelBorder }]}>
          <t.icon size={24} color={p.iconFg} />
          <T f={fonts.semibold} s={11} c={p.text} lh={1.2} a="center" n={2} max={1}>
            {t.name}
          </T>
        </View>
      ))}
    </View>
  )
}

function Pair({ title, note, href, p }: { title: string; note?: string; href?: string; p: CardPalette }) {
  return (
    <Tap href={href} label={title}>
      <T f={fonts.bold} s={13.5} c={href ? p.link : p.text}>
        {title}
      </T>
      {note ? <Meta p={p}>{note}</Meta> : null}
    </Tap>
  )
}

const ART = ['linear-gradient(135deg, #8b5cf6, #ec4899)', 'linear-gradient(135deg, #0f172a, #334155)', 'linear-gradient(135deg, #f472b6, #a78bfa)']

function Projects({ theme, d }: { theme: CardTheme; d: ResumeData }) {
  const p = theme.palette
  if (theme.key === 'creative-portfolio')
    return (
      <View style={[styles.wrap, { gap: 8 }]}>
        {d.projects.map((x, i) => (
          <Tap key={i} href={x.href} label={x.title} style={{ width: '31.4%', gap: 4 }}>
            <View style={{ aspectRatio: 4 / 3, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: '#8b5cf6', backgroundImage: ART[i % 3] }}>
              <FolderKanban size={24} color="rgba(255,255,255,0.88)" />
            </View>
            <T f={fonts.bold} s={12} c={p.text} n={1}>
              {x.title}
            </T>
            {x.outcome ? (
              <T f={fonts.regular} s={11.5} c={p.muted} n={3}>
                {x.outcome}
              </T>
            ) : null}
          </Tap>
        ))}
      </View>
    )

  if (theme.key === 'neon-tech' || theme.key === 'modern-glass' || theme.key === 'premium-dark')
    return (
      <View style={{ gap: 8 }}>
        {d.projects.map((x, i) => (
          <Tap key={i} href={x.href} label={x.title} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12, borderRadius: 14, borderWidth: 1, borderColor: p.panelBorder, backgroundColor: p.iconBg }}>
            <View style={{ width: 44, height: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: p.accent }}>
              <FolderKanban size={21} color={p.onAccent} />
            </View>
            <View style={{ flex: 1, minWidth: 0 }}>
              <T f={fonts.bold} s={14} c={p.text}>
                {x.title}
              </T>
              {(x.description || x.role) && <Meta p={p}>{x.description ?? x.role}</Meta>}
              {x.outcome ? (
                <T f={fonts.semibold} s={12.5} c={p.link}>
                  {x.outcome}
                </T>
              ) : null}
            </View>
            {x.href && <ExternalLink size={16} color={p.muted} />}
          </Tap>
        ))}
      </View>
    )

  return (
    <View style={{ gap: 6 }}>
      {d.projects.map((x, i) => (
        <Tap key={i} href={x.href} label={x.title} style={{ flexDirection: 'row', gap: 9 }}>
          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: p.accent, marginTop: 7 }} />
          <T f={x.href ? fonts.semibold : fonts.regular} s={13.5} c={x.href ? p.link : p.text} style={{ flex: 1 }}>
            {x.title}
            {x.outcome ? <T f={fonts.regular} s={12.5} c={p.muted}>{` — ${x.outcome}`}</T> : null}
          </T>
        </Tap>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14, zIndex: 2 },
  round: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  modeChip: { flexDirection: 'row', alignItems: 'center', gap: 6, maxWidth: '100%', paddingHorizontal: 12, height: 36, borderRadius: 18, borderWidth: 1 },
  quick: { flexDirection: 'row', justifyContent: 'center', gap: 14, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
  quickBtn: { width: 50, height: 50, borderRadius: 25, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  contactTiles: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 2 },
  classicName: { flex: 1, marginLeft: -14, paddingVertical: 16, paddingRight: 14, paddingLeft: 28, borderRadius: 16, backgroundColor: '#ffffff', boxShadow: '0 12px 30px -18px rgba(20, 40, 90, 0.5)' },
  body: { gap: 12, paddingHorizontal: 16, paddingTop: 14, paddingBottom: 22 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap' },
  tile: { width: '22.9%', flexGrow: 1, maxWidth: '32%', alignItems: 'center', gap: 6, paddingVertical: 12, paddingHorizontal: 4, borderRadius: 14, borderWidth: 1 },
  social: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  resume: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, padding: 12, borderRadius: 14, borderWidth: 1, borderStyle: 'dashed' },
})
