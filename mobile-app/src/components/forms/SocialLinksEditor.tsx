import { View } from 'react-native'
import { BrandIcon } from '@/components/ui/BrandIcon'
import { Button, IconButton } from '@/components/ui/Button'
import { TextField } from '@/components/ui/Field'
import { Plus, Trash2 } from '@/components/ui/icons'
import { platformLabels, SOCIAL_PLATFORM_ORDER, socialPlaceholders } from '@/lib/socialLinks'
import { colors } from '@/theme'
import type { SocialLink } from '@/types/api'

/** One link per platform; platforms that aren't used yet are offered as buttons. */
export function SocialLinksEditor({ value, onChange, errors }: { value: SocialLink[]; onChange: (links: SocialLink[]) => void; errors?: Record<number, string> }) {
  const available = SOCIAL_PLATFORM_ORDER.filter((p) => !value.some((l) => l.platform === p))
  return (
    <View style={{ gap: 12 }}>
      {value.map((link, index) => (
        <View key={link.platform} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 9 }}>
          <View style={{ width: 40, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <BrandIcon platform={link.platform} size={21} color={colors.purple} />
          </View>
          <TextField
            style={{ flex: 1 }}
            accessibilityLabel={`${platformLabels[link.platform]} link`}
            placeholder={socialPlaceholders[link.platform]}
            value={link.url}
            error={errors?.[index]}
            onChangeText={(url) => onChange(value.map((l, i) => (i === index ? { ...l, url } : l)))}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType={link.platform === 'WhatsApp' ? 'default' : 'url'}
          />
          <IconButton icon={Trash2} label={`Remove ${platformLabels[link.platform]}`} tone="danger" style={{ marginTop: 4 }} iconSize={18} onPress={() => onChange(value.filter((_, i) => i !== index))} />
        </View>
      ))}
      {available.length > 0 && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {available.map((p) => (
            <Button key={p} size="sm" variant="secondary" icon={Plus} accessibilityLabel={`Add ${platformLabels[p]}`} onPress={() => onChange([...value, { platform: p, url: '' }])}>
              {platformLabels[p]}
            </Button>
          ))}
        </View>
      )}
    </View>
  )
}
