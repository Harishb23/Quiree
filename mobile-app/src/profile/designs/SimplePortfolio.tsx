import { View } from 'react-native'
import { Image } from 'expo-image'
import { ArrowUpRight } from '@/components/ui/icons'
import { ActionIcon, ActionTap, Fill, Portrait, Reveal, Socials, T, Tap } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const INK = '#111111'
const MUTED = '#707070'
const LINE = '#e6e6e6'

function firstSentence(text: string): string {
  const m = /^(.{20,160}?[.!?])(\s|$)/.exec(text.trim())
  return m ? m[1]! : text.length > 160 ? `${text.slice(0, 157)}…` : text
}

/** Free · Simple Portfolio: a one-line intro, numbered project cards and compact experience rows. */
export default function SimplePortfolio(props: DesignProps) {
  const v = useProfileView(props, 'inter', 'inter', ['mono'])
  const { data } = v
  const email = v.quickActions.find((a) => a.key === 'email')
  const h2 = (text: string) => (
    <T heading f={v.font(700)} s={13} c={MUTED} ls={1.8} up style={{ marginTop: 30, marginBottom: 14 }}>
      {text}
    </T>
  )
  return (
    <View style={{ flexGrow: 1, backgroundColor: '#fafafa' }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 18, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: LINE, backgroundColor: 'rgba(250,250,250,0.88)' }}>
        <Portrait v={v} size={34} radius={17} bg={INK} fg="#ffffff" />
        <T f={v.font(700)} s={15} c={INK} n={1} style={{ flex: 1 }}>
          {v.fullName}
        </T>
        {email && (
          <ActionTap action={email} style={{ backgroundColor: v.primary ?? INK, borderRadius: v.radius ?? 999, paddingHorizontal: 16, paddingVertical: 9 }}>
            <T f={v.font(600)} s={14} c="#ffffff">
              Contact
            </T>
          </ActionTap>
        )}
      </View>

      <View style={{ paddingHorizontal: 18, paddingBottom: 44 }}>
        <View style={{ paddingTop: 40 }}>
          <T f={v.font(700)} s={14} c={v.secondary ?? '#e04f2f'} ls={1.1} up style={{ marginBottom: 12 }}>
            {v.designation}
          </T>
          <T heading f={v.head(800)} s={30} c={INK} lh={1.14} ls={-0.6}>
            {data.summary ? firstSentence(data.summary) : `Hi, I’m ${v.firstName}.`}
          </T>
          {v.cover && <Image source={{ uri: v.cover }} style={{ marginTop: 26, width: '100%', height: 200, borderRadius: 14 }} contentFit="cover" />}
        </View>

        {v.show('projects') && data.projects.length > 0 && (
          <>
            {h2('Selected work')}
            <View style={{ gap: 12 }}>
              {data.projects.map((p, i) => (
                <Reveal key={i} v={v}>
                  <Tap href={p.href} label={p.title} style={{ backgroundColor: '#ffffff', borderWidth: 1, borderColor: LINE, borderRadius: 14, padding: 20 }}>
                    <T f={v.face('mono')} s={12} c={MUTED}>
                      {String(i + 1).padStart(2, '0')}
                    </T>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10, marginBottom: 6 }}>
                      <T f={v.font(700)} s={18} c={INK} lh={1.25} style={{ flexShrink: 1 }}>
                        {p.title}
                      </T>
                      {p.href && <ArrowUpRight size={16} color={INK} />}
                    </View>
                    {p.description && (
                      <T f={v.font()} s={14} c="#444444" lh={1.55}>
                        {p.description}
                      </T>
                    )}
                    {p.tech.length > 0 && (
                      <T f={v.face('mono')} s={12} c={MUTED} style={{ marginTop: 10 }}>
                        {p.tech.join(' / ')}
                      </T>
                    )}
                  </Tap>
                </Reveal>
              ))}
            </View>
          </>
        )}

        {v.show('experience') && data.experiences.length > 0 && (
          <Reveal v={v}>
            {h2('Experience')}
            {data.experiences.map((w, i) => (
              <View key={i} style={{ paddingVertical: 12, borderTopWidth: 1, borderTopColor: LINE }}>
                <T f={v.font()} s={15} c={INK}>
                  {w.title}
                </T>
                <T f={v.font()} s={14} c={MUTED}>
                  {[w.company, w.dateRange].filter(Boolean).join(' · ')}
                </T>
              </View>
            ))}
          </Reveal>
        )}
        {v.show('skills') && data.skillCount > 0 && (
          <Reveal v={v}>
            {h2('Tools & skills')}
            <T f={v.font()} s={15} c={INK} lh={1.8}>
              {data.skillGroups.flatMap((g) => g.items.map((x) => x.name)).join(', ')}
            </T>
          </Reveal>
        )}

        <View style={{ marginTop: 34, paddingTop: 20, borderTopWidth: 1, borderTopColor: LINE, gap: 14 }}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 20, rowGap: 10 }}>
            {v.quickActions.map((a) => (
              <ActionTap key={a.key} action={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 34 }}>
                <ActionIcon kind={a.key} size={16} color={INK} />
                <T f={v.font(600)} s={15} c={INK}>
                  {a.label}
                </T>
              </ActionTap>
            ))}
          </View>
          <Socials v={v} color={INK} style={{ gap: 8 }} item={{ width: 38, height: 38, borderRadius: 10, borderWidth: 1, borderColor: LINE }} />
        </View>
      </View>
    </View>
  )
}
