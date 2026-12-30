import type { ReactNode } from 'react'
import { View } from 'react-native'
import { Briefcase, GraduationCap, MapPin } from '@/components/ui/icons'
import { ActionIcon, ActionTap, Fill, Portrait, Reveal, Socials, T, Tap } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const NAVY = '#0f1e3d'
const INK = '#142033'
const MUTED = '#5d6b82'

/** Free · Professional Profile: navy header band, 2×2 contact tiles and an experience timeline. */
export default function ProfessionalProfile(props: DesignProps) {
  const v = useProfileView(props)
  const { data } = v
  const accent = v.secondary ?? '#2f6fed'
  const card = (title: string, body: ReactNode) => (
    <Reveal v={v} style={{ backgroundColor: '#ffffff', borderRadius: 16, padding: 20, boxShadow: '0 1px 3px rgba(15,30,61,0.06)' }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <View style={{ width: 4, height: 16, borderRadius: 2, backgroundColor: accent }} />
        <T heading f={v.head(700)} s={15} c={NAVY}>
          {title}
        </T>
      </View>
      {body}
    </Reveal>
  )
  return (
    <View style={{ flexGrow: 1, backgroundColor: '#f3f5f9', paddingBottom: 36 }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ backgroundColor: v.primary ?? NAVY, paddingHorizontal: 20, paddingTop: 34, paddingBottom: 72 }}>
        {v.cover && (
          <>
            <Fill uri={v.cover} />
            <View style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(180deg, rgba(15,30,61,0.55), rgba(15,30,61,0.92))' }} />
          </>
        )}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 18 }}>
          <Portrait v={v} size={98} radius={22} bg="#33405c" fg="#ffffff" border={{ width: 3, color: 'rgba(255,255,255,0.85)' }} />
          <View style={{ flex: 1, minWidth: 0 }}>
            <T heading f={v.head(700)} s={25} c="#ffffff" lh={1.16}>
              {v.fullName}
            </T>
            <T f={v.font(500)} s={16} c="rgba(255,255,255,0.88)" style={{ marginTop: 4, marginBottom: 6 }}>
              {v.designation}
            </T>
            {v.company && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <Briefcase size={14} color="rgba(255,255,255,0.72)" />
                <T f={v.font()} s={13} c="rgba(255,255,255,0.72)" style={{ flex: 1 }}>
                  {v.company}
                </T>
              </View>
            )}
            {v.mode.contact.location && (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 2 }}>
                <MapPin size={14} color="rgba(255,255,255,0.72)" />
                <T f={v.font()} s={13} c="rgba(255,255,255,0.72)" style={{ flex: 1 }}>
                  {v.mode.contact.location}
                </T>
              </View>
            )}
          </View>
        </View>
      </View>

      <View style={{ marginTop: -46, paddingHorizontal: 16, gap: 16 }}>
        {v.quickActions.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {v.quickActions.slice(0, 4).map((a) => (
              <ActionTap
                key={a.key}
                action={a}
                style={{ flexGrow: 1, flexBasis: '46%', alignItems: 'center', gap: 8, paddingVertical: 16, backgroundColor: '#ffffff', borderRadius: v.radius ?? 14, boxShadow: '0 6px 18px -10px rgba(15,30,61,0.35)' }}
              >
                <ActionIcon kind={a.key} size={20} color={accent} />
                <T f={v.font(600)} s={14} c={INK}>
                  {a.label}
                </T>
              </ActionTap>
            ))}
          </View>
        )}
        <Socials v={v} color={NAVY} style={{ gap: 8 }} item={{ width: 42, height: 42, borderRadius: 12, backgroundColor: '#ffffff', boxShadow: '0 2px 8px rgba(15,30,61,0.08)' }} />

        {v.show('about') && data.summary && card('About', <T f={v.font()} s={15} c="#34425a" lh={1.65}>{data.summary}</T>)}

        {v.show('experience') &&
          data.experiences.length > 0 &&
          card(
            'Experience',
            data.experiences.map((w, i) => {
              const last = i === data.experiences.length - 1
              return (
                <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
                  <View style={{ width: 16, alignItems: 'center' }}>
                    <View style={{ width: 16, height: 16, borderRadius: 8, borderWidth: 4, borderColor: accent, backgroundColor: '#ffffff', marginTop: 2 }} />
                    {!last && <View style={{ flex: 1, width: 2, backgroundColor: '#e3e8f1' }} />}
                  </View>
                  <View style={{ flex: 1, paddingBottom: last ? 0 : 18 }}>
                    <T f={v.font(700)} s={15} c={INK}>
                      {w.title}
                    </T>
                    <T f={v.font()} s={13} c={MUTED} style={{ marginTop: 2, marginBottom: w.description ? 6 : 0 }}>
                      {[w.company, w.dateRange].filter(Boolean).join(' · ')}
                    </T>
                    {w.description && (
                      <T f={v.font()} s={14.5} c="#34425a" lh={1.6}>
                        {w.description}
                      </T>
                    )}
                  </View>
                </View>
              )
            }),
          )}

        {v.show('skills') &&
          data.skillCount > 0 &&
          card(
            'Skills',
            <View style={{ gap: 12 }}>
              {data.skillGroups.map((g) => (
                <View key={g.name} style={{ gap: 8 }}>
                  <T f={v.font(600)} s={12} c={MUTED} ls={1} up>
                    {g.name}
                  </T>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
                    {g.items.map((i) => (
                      <View key={i.name} style={{ backgroundColor: '#eef3ff', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 5 }}>
                        <T f={v.font(500)} s={13} c="#1d3f8f">
                          {i.name}
                        </T>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>,
          )}

        {v.show('education') &&
          data.educations.length > 0 &&
          card(
            'Education',
            <View style={{ gap: 12 }}>
              {data.educations.map((e, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
                  <GraduationCap size={18} color="#2f6fed" />
                  <View style={{ flex: 1 }}>
                    <T f={v.font(700)} s={15} c={INK}>
                      {e.degree}
                    </T>
                    <T f={v.font()} s={13} c={MUTED}>
                      {[e.institution, e.years].filter(Boolean).join(' · ')}
                    </T>
                  </View>
                </View>
              ))}
            </View>,
          )}

        {v.show('certifications') &&
          data.certifications.length > 0 &&
          card(
            'Certifications',
            <View style={{ gap: 8 }}>
              {data.certifications.map((c, i) => (
                <Tap key={i} href={c.href} label={c.name}>
                  <T f={v.font()} s={14} c={INK}>
                    <T f={v.font(700)} s={14} c={c.href ? accent : INK}>{c.name}</T>
                    {c.issuer ? ` — ${c.issuer}` : ''}
                  </T>
                </Tap>
              ))}
            </View>,
          )}
      </View>
    </View>
  )
}
