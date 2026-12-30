import { View } from 'react-native'
import { ActionIcon, ActionTap, Fill, Portrait, Reveal, Socials, T } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const INK = '#1c1b1f'
const MUTED = '#6f6b75'
const LINE = '#ebe8ef'

/** Free · Minimal Personal: a quiet, typographic page with name and story first. */
export default function MinimalPersonal(props: DesignProps) {
  const v = useProfileView(props, 'inter', 'playfair')
  const { data } = v
  const section = (title: string, body: React.ReactNode, key?: string) => (
    <Reveal key={key ?? title} v={v} style={{ marginTop: 40, gap: 12 }}>
      <T heading f={v.font(600)} s={12} c={MUTED} ls={1.9} up>
        {title}
      </T>
      {body}
    </Reveal>
  )
  return (
    <View style={{ flexGrow: 1, backgroundColor: '#fdfcfb', paddingBottom: 48 }}>
      {v.background && <Fill uri={v.background} />}
      {v.cover && (
        <View style={{ height: 140 }}>
          <Fill uri={v.cover} />
        </View>
      )}
      <View style={{ paddingHorizontal: 24, paddingTop: v.cover ? 0 : 40, marginTop: v.cover ? -50 : 0 }}>
        <Portrait v={v} size={96} radius={48} bg="#ecebf1" fg={INK} border={{ width: 4, color: '#fdfcfb' }} style={{ boxShadow: '0 6px 20px rgba(0,0,0,0.08)' }} />
        <T heading f={v.head(700)} s={40} c={INK} lh={1.08} style={{ marginTop: 22, marginBottom: 8 }}>
          {v.fullName}
        </T>
        <T f={v.font()} s={17} c={INK}>
          {v.designation}
          {v.company && <T f={v.font()} s={17} c={MUTED}>{` at ${v.company}`}</T>}
        </T>
        {v.mode.contact.location && (
          <T f={v.font()} s={14} c={MUTED} style={{ marginTop: 6 }}>
            {v.mode.contact.location}
          </T>
        )}

        {v.show('about') && data.summary && (
          <T f={v.font()} s={17} c="#3b3940" lh={1.7} style={{ marginTop: 28 }}>
            {data.summary}
          </T>
        )}

        {v.quickActions.length > 0 && (
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 22, rowGap: 8, paddingVertical: 16, marginTop: 28, borderTopWidth: 1, borderBottomWidth: 1, borderColor: LINE }}>
            {v.quickActions.map((a) => (
              <ActionTap key={a.key} action={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 34 }}>
                <ActionIcon kind={a.key} size={15} color={v.primary ?? INK} />
                <T f={v.font(600)} s={15} c={v.primary ?? INK}>
                  {a.label}
                </T>
              </ActionTap>
            ))}
          </View>
        )}
        <Socials v={v} color={INK} style={{ marginTop: 16 }} item={{ width: 40, height: 40, borderRadius: v.radius ?? 20, borderWidth: 1, borderColor: LINE }} />

        {v.show('experience') &&
          data.experiences.length > 0 &&
          section(
            'Now & before',
            data.experiences.slice(0, 4).map((w, i) => (
              <T key={i} f={v.font()} s={15} c={INK} lh={1.55}>
                <T f={v.font(700)} s={15} c={INK}>{w.title}</T>, {w.company}
                {w.dateRange ? <T f={v.font()} s={15} c={MUTED}>{` · ${w.dateRange}`}</T> : null}
              </T>
            )),
          )}
        {v.show('skills') &&
          data.skillCount > 0 &&
          section(
            'Good at',
            <T f={v.font()} s={15} c={INK} lh={1.7}>
              {data.skillGroups.flatMap((g) => g.items.map((i) => i.name)).join(' · ')}
            </T>,
          )}
        {v.show('services') &&
          data.services.length > 0 &&
          section(
            'I can help with',
            data.services.map((sv, i) => (
              <T key={i} f={v.font()} s={15} c={INK} lh={1.55}>
                <T f={v.font(700)} s={15} c={INK}>{sv.name}</T>
                {sv.description ? <T f={v.font()} s={15} c={MUTED}>{` — ${sv.description}`}</T> : null}
              </T>
            )),
          )}
        {v.show('custom') &&
          data.customSections.map((c, i) =>
            section(
              c.title,
              <T f={v.font()} s={15} c={INK} lh={1.7}>
                {c.content}
              </T>,
              `custom-${i}`,
            ),
          )}
      </View>
    </View>
  )
}
