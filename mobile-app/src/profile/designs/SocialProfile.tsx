import { View } from 'react-native'
import { Image } from 'expo-image'
import { BrandIcon } from '@/components/ui/BrandIcon'
import type { SocialPlatform } from '@/types/api'
import { ActionIcon, ActionTap, Fill, Portrait, T, Tap } from '../kit'
import { useProfileView, type DesignProps } from '../view'

const INK = '#221a2b'
const BRAND: Partial<Record<SocialPlatform, string>> = {
  Instagram: '#E1306C',
  YouTube: '#FF0033',
  LinkedIn: '#0A66C2',
  Facebook: '#1877F2',
  Twitter: '#111111',
  GitHub: '#24292F',
  WhatsApp: '#25D366',
  Website: '#5B4BDB',
}

/** Free · Social Media Profile: link-in-bio with big, thumb-friendly buttons. */
export default function SocialProfile(props: DesignProps) {
  const v = useProfileView(props, 'jakarta')
  const handle = v.permanentUrl.split('/').filter(Boolean).pop()
  const radius = v.radius ?? 18
  const button = {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    minHeight: 58,
    padding: 8,
    borderRadius: radius,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(34,26,43,0.06)',
    boxShadow: '0 2px 0 rgba(34,26,43,0.08), 0 8px 20px -14px rgba(34,26,43,0.4)',
  }
  const icon = (color: string) => ({ width: 42, height: 42, borderRadius: Math.max(0, Math.min(radius, 30) - 6), alignItems: 'center' as const, justifyContent: 'center' as const, backgroundColor: color })
  const label = (text: string) => (
    <T f={v.font(700)} s={16} c={INK} a="center" style={{ flex: 1, marginRight: 42 }}>
      {text}
    </T>
  )
  return (
    <View style={{ flexGrow: 1, backgroundColor: v.secondary ?? '#fff4ee', paddingHorizontal: 18, paddingTop: 44, paddingBottom: 44, alignItems: 'center' }}>
      {v.background && <Fill uri={v.background} />}
      <View style={{ width: 112, height: 112 }}>
        {v.cover && <Image source={{ uri: v.cover }} style={{ position: 'absolute', left: -10, top: -10, width: 132, height: 132, borderRadius: 66 }} contentFit="cover" />}
        <Portrait v={v} size={112} radius={56} bg={v.primary ?? '#ff7a59'} fg="#ffffff" border={{ width: 4, color: '#ffffff' }} style={{ boxShadow: '0 10px 30px -12px rgba(34,26,43,0.4)' }} />
      </View>
      <T heading f={v.head(800)} s={24} c={INK} a="center" style={{ marginTop: 18 }}>
        {v.fullName}
      </T>
      {handle && (
        <T f={v.font(600)} s={14} c="#8a7d94" a="center">
          @{handle}
        </T>
      )}
      {v.show('about') && v.data.summary && (
        <T f={v.font()} s={15} c="#4d4357" lh={1.6} a="center" style={{ marginTop: 14, maxWidth: 380 }}>
          {v.data.summary}
        </T>
      )}
      <View style={{ alignSelf: 'stretch', gap: 12, marginTop: 26 }}>
        {v.show('social') &&
          v.data.socialLinks.map((l) => (
            <Tap key={l.platform} href={l.href} meta={{ social: l.platform }} label={l.label} style={button}>
              <View style={icon(BRAND[l.platform] ?? v.primary ?? '#ff7a59')}>
                <BrandIcon platform={l.platform} size={20} color="#ffffff" />
              </View>
              {label(l.label)}
            </Tap>
          ))}
        {v.quickActions
          .filter((a) => a.key !== 'map')
          .map((a) => (
            <ActionTap key={a.key} action={a} style={button}>
              <View style={icon(v.primary ?? INK)}>
                <ActionIcon kind={a.key} size={20} color="#ffffff" />
              </View>
              {label(a.label)}
            </ActionTap>
          ))}
      </View>
    </View>
  )
}
