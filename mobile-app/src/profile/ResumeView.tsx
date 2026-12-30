import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { BrandIcon } from '@/components/ui/BrandIcon'
import {
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  ExternalLink,
  FileText,
  FolderKanban,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  UserRound,
  Wrench,
  type LucideIcon,
} from '@/components/ui/icons'
import { useResumeData, type ContactKind } from '@/lib/resume'
import { fonts } from '@/theme'
import type { PublicMode } from '@/types/api'
import { Img } from '@/components/ui/Avatar'
import { getCardTheme, type CardPalette } from './cardThemes'
import { T, Tap, type LinkMeta } from './kit'

const CONTACT_ICONS: Record<ContactKind, LucideIcon> = { email: Mail, phone: Phone, location: MapPin, website: Globe }

/** Designs that show skill levels as bars when the owner entered them. */
const BARS = new Set(['neon-tech', 'premium-dark'])

/** The complete résumé behind a profile card, in the card's own colours. */
export function ResumeView({ fullName, photoUrl, permanentUrl, mode, topInset = 0 }: { fullName: string; photoUrl: string | null; permanentUrl: string; mode: PublicMode; topInset?: number }) {
  const data = useResumeData(mode, permanentUrl)
  const theme = getCardTheme(mode.templateKey)
  const p = theme.palette
  const name = theme.key === 'elegant-white' ? fonts.serif : fonts.heavy
  const corporate = theme.key === 'corporate'

  return (
    <View style={{ backgroundColor: p.bg, backgroundImage: p.bgImage, paddingTop: topInset, paddingBottom: 26 }}>
      <View style={{ alignItems: 'center', paddingHorizontal: 22, paddingTop: 22, paddingBottom: 8 }}>
        {photoUrl && (
          <View style={{ padding: 3, borderRadius: 56, backgroundColor: p.ring, backgroundImage: p.ringImage, marginBottom: 14 }}>
            <Img src={photoUrl} label={fullName} style={{ width: 100, height: 100, borderRadius: 50 }} />
          </View>
        )}
        <T heading f={name} s={29} c={p.text} lh={1.15} a="center" ls={-0.4}>
          {fullName}
        </T>
        {mode.designation && (
          <T f={fonts.semibold} s={16} c={p.link} a="center" style={{ marginTop: 6 }}>
            {mode.designation}
          </T>
        )}
        {mode.companyName && (
          <T f={fonts.regular} s={14.5} c={p.muted} a="center" style={{ marginTop: 2 }}>
            {mode.companyName}
          </T>
        )}
        {data.contact.length > 0 && (
          <View style={{ alignSelf: 'stretch', gap: 8, marginTop: 18, padding: 14, borderRadius: 16, backgroundColor: p.iconBg, borderWidth: 1, borderColor: p.panelBorder }}>
            {data.contact.map((c) => {
              const Icon = CONTACT_ICONS[c.kind]
              const meta: LinkMeta | undefined = c.kind === 'website' ? { action: 'website' } : undefined
              return (
                <Tap key={c.kind} href={c.href} meta={meta} label={c.value} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 26 }}>
                  <Icon size={16} color={p.iconFg} />
                  <T f={fonts.regular} s={14} c={p.text} style={{ flex: 1 }}>
                    {c.value}
                  </T>
                </Tap>
              )
            })}
          </View>
        )}
        {data.socialLinks.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 14 }}>
            {data.socialLinks.map((l) => (
              <Tap key={l.platform} href={l.href} meta={{ social: l.platform }} label={l.label} style={[styles.social, { backgroundColor: p.iconBg, borderColor: p.panelBorder }]}>
                <BrandIcon platform={l.platform} size={18} color={theme.dark ? p.iconFg : p.accent} />
              </Tap>
            ))}
          </View>
        )}
      </View>

      <View style={{ paddingHorizontal: 18, gap: 26, marginTop: 20 }}>
        {data.summary && (
          <Section icon={UserRound} title={corporate ? 'Executive Summary' : 'About Me'} p={p}>
            <Para p={p}>{data.summary}</Para>
          </Section>
        )}

        {data.experiences.length > 0 && (
          <Section icon={Briefcase} title={corporate ? 'Professional Experience' : 'Work Experience'} p={p}>
            <View style={{ gap: 20, paddingLeft: 18, borderLeftWidth: 2, borderLeftColor: p.divider, marginLeft: 5 }}>
              {data.experiences.map((w, i) => (
                <View key={i} style={{ gap: 2 }}>
                  <View style={{ position: 'absolute', left: -24, top: 5, width: 10, height: 10, borderRadius: 5, backgroundColor: p.accent }} />
                  <Head p={p}>{w.title}</Head>
                  <T f={fonts.semibold} s={14} c={p.link}>
                    {[w.company, w.location].filter(Boolean).join(' · ')}
                  </T>
                  {!!w.dateRange && <Note p={p}>{w.dateRange}</Note>}
                  {w.description && <Para p={p} top={6}>{w.description}</Para>}
                  {w.bullets.length > 0 && (
                    <View style={{ gap: 5, marginTop: 6 }}>
                      {w.bullets.map((b, j) => (
                        <View key={j} style={{ flexDirection: 'row', gap: 9 }}>
                          <View style={{ width: 5, height: 5, borderRadius: 3, backgroundColor: p.accent, marginTop: 8 }} />
                          <T f={fonts.regular} s={14} c={p.muted} lh={1.5} style={{ flex: 1 }}>
                            {b}
                          </T>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              ))}
            </View>
          </Section>
        )}

        {data.skillCount > 0 && (
          <Section icon={Sparkles} title={corporate ? 'Core Competencies' : 'Skills & Expertise'} p={p}>
            <View style={{ gap: 14 }}>
              {data.skillGroups.map((g) => (
                <View key={g.name} style={{ gap: 8 }}>
                  {data.skillGroups.length > 1 && (
                    <T f={fonts.semibold} s={12} c={p.muted} ls={0.8} up>
                      {g.name}
                    </T>
                  )}
                  {BARS.has(theme.key) && g.items.some((s) => s.level != null) ? (
                    g.items.map((s) => (
                      <View key={s.name} style={{ gap: 5 }}>
                        <T f={fonts.medium} s={13.5} c={p.text}>
                          {s.name}
                        </T>
                        {s.level != null && (
                          <View accessible accessibilityLabel={`${s.level}%`} style={{ height: 6, borderRadius: 3, backgroundColor: p.divider, overflow: 'hidden' }}>
                            <View style={{ height: 6, width: `${s.level}%`, borderRadius: 3, backgroundColor: p.accent }} />
                          </View>
                        )}
                      </View>
                    ))
                  ) : (
                    <Chips items={g.items.map((s) => s.name)} p={p} />
                  )}
                </View>
              ))}
            </View>
          </Section>
        )}

        {data.projects.length > 0 && (
          <Section icon={FolderKanban} title={corporate ? 'Key Projects' : 'Projects'} p={p}>
            <View style={{ gap: 10 }}>
              {data.projects.map((x, i) => (
                <Box key={i} p={p}>
                  <Head p={p}>{x.title}</Head>
                  {x.role && (
                    <T f={fonts.semibold} s={13.5} c={p.link}>
                      {x.role}
                    </T>
                  )}
                  {x.description && <Para p={p} top={4}>{x.description}</Para>}
                  {x.outcome && (
                    <T f={fonts.semibold} s={13.5} c={p.text} lh={1.5} style={{ marginTop: 6 }}>
                      {x.outcome}
                    </T>
                  )}
                  {x.tech.length > 0 && (
                    <View style={{ marginTop: 10 }}>
                      <Chips items={x.tech} p={p} />
                    </View>
                  )}
                  {x.href && <More href={x.href} label="View project" p={p} />}
                </Box>
              ))}
            </View>
          </Section>
        )}

        {data.achievements.length > 0 && (
          <Section icon={Award} title={corporate ? 'Key Achievements' : 'Achievements'} p={p}>
            <View style={{ gap: 12 }}>
              {data.achievements.map((a, i) => (
                <View key={i} style={{ gap: 2 }}>
                  <Head p={p}>{a.title}</Head>
                  {!!a.dateLabel && <Note p={p}>{a.dateLabel}</Note>}
                  {a.description && <Para p={p}>{a.description}</Para>}
                </View>
              ))}
            </View>
          </Section>
        )}

        {data.educations.length > 0 && (
          <Section icon={GraduationCap} title="Education" p={p}>
            <View style={{ gap: 14 }}>
              {data.educations.map((e, i) => (
                <View key={i} style={{ gap: 2 }}>
                  <Head p={p}>
                    {e.degree}
                    {e.fieldOfStudy ? `, ${e.fieldOfStudy}` : ''}
                  </Head>
                  <T f={fonts.regular} s={14} c={p.text}>
                    {e.institution}
                  </T>
                  {!!(e.years || e.grade) && <Note p={p}>{[e.years, e.grade].filter(Boolean).join(' · ')}</Note>}
                  {e.description && <Para p={p}>{e.description}</Para>}
                </View>
              ))}
            </View>
          </Section>
        )}

        {data.certifications.length > 0 && (
          <Section icon={BadgeCheck} title="Certifications" p={p}>
            <View style={{ gap: 14 }}>
              {data.certifications.map((c, i) => (
                <View key={i} style={{ gap: 2 }}>
                  <Head p={p}>{c.name}</Head>
                  {!!(c.issuer || c.dateLabel) && <Note p={p}>{[c.issuer, c.dateLabel].filter(Boolean).join(' · ')}</Note>}
                  {c.href && <More href={c.href} label="View credential" p={p} />}
                </View>
              ))}
            </View>
          </Section>
        )}

        {data.services.length > 0 && (
          <Section icon={Wrench} title="Services" p={p}>
            <View style={{ gap: 10 }}>
              {data.services.map((sv, i) => (
                <Box key={i} p={p}>
                  <Head p={p}>{sv.name}</Head>
                  {sv.description && <Para p={p}>{sv.description}</Para>}
                </Box>
              ))}
            </View>
          </Section>
        )}

        {(data.details.length > 0 || data.businessDescription) && (
          <Section icon={Building2} title={corporate ? 'Organisation' : 'Professional Details'} p={p}>
            <View style={{ gap: 10 }}>
              {data.details.map((x) => (
                <View key={x.label}>
                  <Note p={p}>{x.label}</Note>
                  <Tap href={x.href} meta={x.label === 'GitHub' ? { social: 'GitHub' } : { action: 'website' }} label={x.value}>
                    <T f={fonts.semibold} s={14} c={x.href ? p.link : p.text}>
                      {x.value}
                    </T>
                  </Tap>
                </View>
              ))}
              {data.businessDescription && <Para p={p}>{data.businessDescription}</Para>}
            </View>
          </Section>
        )}

        {data.customSections.map((c, i) => (
          <Section key={i} icon={FileText} title={c.title} p={p}>
            <Para p={p}>{c.content}</Para>
          </Section>
        ))}

        {data.profileUrlLabel && (
          <T f={fonts.regular} s={12} c={p.muted} a="center">
            {data.profileUrlLabel}
          </T>
        )}
      </View>
    </View>
  )
}

function Section({ icon: Icon, title, p, children }: { icon: LucideIcon; title: string; p: CardPalette; children: ReactNode }) {
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingBottom: 9, borderBottomWidth: 1, borderBottomColor: p.divider }}>
        <Icon size={19} color={p.sectionIcon} />
        <T heading f={fonts.heavy} s={17} c={p.text} style={{ flex: 1 }}>
          {title}
        </T>
      </View>
      {children}
    </View>
  )
}

const Head = ({ p, children }: { p: CardPalette; children: ReactNode }) => (
  <T f={fonts.bold} s={15} c={p.text}>
    {children}
  </T>
)
const Note = ({ p, children }: { p: CardPalette; children: ReactNode }) => (
  <T f={fonts.regular} s={12.5} c={p.muted}>
    {children}
  </T>
)
const Para = ({ p, children, top = 0 }: { p: CardPalette; children: ReactNode; top?: number }) => (
  <T f={fonts.regular} s={14} c={p.muted} lh={1.6} style={{ marginTop: top }}>
    {children}
  </T>
)
const Box = ({ p, children }: { p: CardPalette; children: ReactNode }) => (
  <View style={{ padding: 14, borderRadius: 16, backgroundColor: p.iconBg, borderWidth: 1, borderColor: p.panelBorder === 'transparent' ? p.divider : p.panelBorder }}>{children}</View>
)
const More = ({ href, label, p }: { href: string; label: string; p: CardPalette }) => (
  <Tap href={href} label={label} style={{ alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 32 }}>
    <T f={fonts.semibold} s={13.5} c={p.link}>
      {label}
    </T>
    <ExternalLink size={14} color={p.link} />
  </Tap>
)

function Chips({ items, p }: { items: string[]; p: CardPalette }) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
      {items.map((name) => (
        <View key={name} style={{ backgroundColor: p.chipBg, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 5, borderWidth: p.chipBorder ? 1 : 0, borderColor: p.chipBorder }}>
          <T f={fonts.semibold} s={12.5} c={p.chipText}>
            {name}
          </T>
        </View>
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  social: { width: 40, height: 40, borderRadius: 12, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
})
