import { View } from 'react-native'
import { Contact, Info, Layers, Lock, Palette, QrCode, RotateCcw, ShieldCheck, Smartphone, type LucideIcon } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { features, honestNotes, viewerFlow, type FeatureItem } from '@/content/siteContent'
import { colors } from '@/theme'
import { CallToAction, InfoCard, InfoPage, Section, Steps } from './parts'

const ICONS: Record<FeatureItem['icon'], LucideIcon> = { layers: Layers, qr: QrCode, contact: Contact, smartphone: Smartphone, palette: Palette, memory: RotateCcw, shield: ShieldCheck, lock: Lock }

export function FeaturesScreen() {
  return (
    <InfoPage name="How Quiree works" title="Built for multi-role professionals" intro="Multiple identities, one permanent QR code, and a viewer experience that just works.">
      <Section eyebrow="Platform" title="Everything in one place">
        {features.map((f) => (
          <InfoCard key={f.title} icon={ICONS[f.icon]} title={f.title} text={f.description} />
        ))}
      </Section>
      <Section eyebrow="Viewer experience" title="What happens when someone scans your QR" text="No app, no sign-up. Just your profile, with the right card every time.">
        <Steps items={viewerFlow} />
        <InfoCard
          icon={Layers}
          gold
          title="Your visitors choose"
          text="People can pick one or several of your cards. Their choice is remembered: if you put another card first later, someone who comes back still sees what they chose, as long as that card is still visible."
        />
        {honestNotes.map((n) => (
          <View key={n} style={{ flexDirection: 'row', gap: 10 }}>
            <Info size={17} color={colors.mutedPurple} style={{ marginTop: 1 }} />
            <Text variant="small" style={{ flex: 1 }}>
              {n}
            </Text>
          </View>
        ))}
      </Section>
      <CallToAction title="See it with your own profile" text="Create your account and share your QR code today." />
    </InfoPage>
  )
}
