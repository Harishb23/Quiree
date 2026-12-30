import { View } from 'react-native'
import { Building2, ChevronRight } from '@/components/ui/icons'
import { ActionIcon, ActionTap, Fill, Portrait, Reveal, Socials, T } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const TEAL = '#0f766e'
const DEEP = '#042f2e'
const INK = '#12312f'

/** Free · Basic Business: the business first, then numbered services and the owner as contact person. */
export default function BasicBusiness(props: DesignProps) {
  const v = useProfileView(props, 'jakarta')
  const { data, mode } = v
  const about = data.businessDescription ?? data.summary
  const title = (text: string) => (
    <T heading f={v.head(700)} s={19} c={INK} style={{ marginBottom: 12 }}>
      {text}
    </T>
  )
  return (
    <View style={{ flexGrow: 1, backgroundColor: '#f7faf9', paddingBottom: 36 }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ backgroundColor: v.primary ?? DEEP, alignItems: 'center', paddingHorizontal: 20, paddingTop: 40, paddingBottom: 38, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, overflow: 'hidden' }}>
        {v.cover && (
          <>
            <Fill uri={v.cover} />
            <View style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(0deg, rgba(4,47,46,0.85), rgba(4,47,46,0.35))' }} />
          </>
        )}
        <View style={{ width: 60, height: 60, borderRadius: 18, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.14)', borderWidth: 1, borderColor: 'rgba(255,255,255,0.3)' }}>
          <Building2 size={26} color="#ffffff" />
        </View>
        <T heading f={v.head(800)} s={28} c="#ffffff" lh={1.16} a="center" style={{ marginTop: 14, marginBottom: 6 }}>
          {mode.businessName ?? v.company ?? v.fullName}
        </T>
        {mode.industry && (
          <T f={v.font(600)} s={14} c="#99f6e4" ls={1.4} up a="center">
            {mode.industry}
          </T>
        )}
        {mode.contact.location && (
          <T f={v.font()} s={14} c="rgba(255,255,255,0.8)" a="center" style={{ marginTop: 6 }}>
            {mode.contact.location}
          </T>
        )}
      </View>

      <View style={{ paddingHorizontal: 18, paddingTop: 26, gap: 26 }}>
        {v.show('about') && about && (
          <Reveal v={v}>
            {title('About us')}
            <T f={v.font()} s={15} c="#2f4b48" lh={1.7}>
              {about}
            </T>
          </Reveal>
        )}

        {v.show('services') && data.services.length > 0 && (
          <Reveal v={v}>
            {title('What we offer')}
            <View style={{ gap: 10 }}>
              {data.services.map((sv, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 14, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#dceee9', borderRadius: 16, padding: 16 }}>
                  <T f={v.font(800)} s={15} c={v.secondary ?? TEAL}>
                    {String(i + 1).padStart(2, '0')}
                  </T>
                  <View style={{ flex: 1, gap: 4 }}>
                    <T f={v.font(700)} s={16} c={INK}>
                      {sv.name}
                    </T>
                    {sv.description && (
                      <T f={v.font()} s={14} c="#4b6663" lh={1.55}>
                        {sv.description}
                      </T>
                    )}
                  </View>
                </View>
              ))}
            </View>
          </Reveal>
        )}

        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#ecfdf8', borderRadius: 18, padding: 16 }}>
          <Portrait v={v} size={56} radius={28} bg={TEAL} fg="#ffffff" />
          <View style={{ flex: 1 }}>
            <T f={v.font(700)} s={12} c={TEAL} ls={1} up>
              Your contact
            </T>
            <T f={v.font(700)} s={16} c={INK}>
              {v.fullName}
            </T>
            <T f={v.font()} s={13} c="#4b6663">
              {v.designation}
            </T>
          </View>
        </View>

        {v.quickActions.length > 0 && (
          <Reveal v={v}>
            {title('Get in touch')}
            <View style={{ backgroundColor: '#ffffff', borderRadius: 16, borderWidth: 1, borderColor: '#dceee9' }}>
              {v.quickActions.map((a, i) => (
                <ActionTap key={a.key} action={a} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, minHeight: 52, borderTopWidth: i ? 1 : 0, borderTopColor: '#e8f2ef' }}>
                  <ActionIcon kind={a.key} color={TEAL} />
                  <T f={v.font(600)} s={15} c={INK} style={{ flex: 1 }}>
                    {a.label}
                  </T>
                  <ChevronRight size={16} color="#9bb8b2" />
                </ActionTap>
              ))}
            </View>
          </Reveal>
        )}
        <Socials v={v} color={DEEP} style={{ justifyContent: 'center' }} item={{ width: 44, height: 44, borderRadius: 22, backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#dceee9' }} />
      </View>
    </View>
  )
}
