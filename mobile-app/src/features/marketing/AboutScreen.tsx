import { View } from 'react-native'
import { Avatar } from '@/components/ui/Avatar'
import { Card } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Feedback'
import { Grid } from '@/components/ui/Grid'
import { Eye, Gem, RefreshCw, ShieldCheck, Target, UserRound } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { aboutTeaser, founder, isPlaceholder, values, vision } from '@/content/siteContent'
import { colors } from '@/theme'
import { CallToAction, InfoCard, InfoPage, Section } from './parts'

const FACTS = [
  ['Many cards', 'One for every role, in one account'],
  ['Permanent', 'Links and QR codes that never break'],
  ['Resume-grade', 'Complete profiles, not tiny cards'],
  ['Private', 'You choose what is published'],
] as const
const VALUE_ICONS = [UserRound, RefreshCw, Gem, ShieldCheck]

export function AboutScreen() {
  return (
    <InfoPage name="About Quiree" title="We help professionals be every version of themselves" intro={`${config.appName} turns the many roles you play into beautiful, resume-quality profiles — all shared through one permanent QR code.`}>
      <Section eyebrow="Our story" title={aboutTeaser.title}>
        {aboutTeaser.body.map((p) => (
          <Text key={p} color={colors.textMuted}>
            {p}
          </Text>
        ))}
        <Grid min={150} max={4}>
          {FACTS.map(([title, text]) => (
            <Card key={title} tone="mist" style={{ gap: 3, flexGrow: 1 }}>
              <Text variant="h3" color={colors.purple} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                {title}
              </Text>
              <Text variant="caption">{text}</Text>
            </Card>
          ))}
        </Grid>
      </Section>
      <Section eyebrow="Vision & mission" title="Where we are heading">
        <InfoCard icon={Eye} title="Our vision" text={vision.vision} />
        <InfoCard icon={Target} title="Our mission" text={vision.mission} />
      </Section>
      <Section eyebrow="Our values" title="What guides every decision">
        {values.map((v, i) => (
          <InfoCard key={v.title} icon={VALUE_ICONS[i] ?? Gem} title={v.title} text={v.description} />
        ))}
      </Section>
      {!isPlaceholder(founder.name) && (
        <Section eyebrow="Founder" title="Meet the founder">
          <Card style={{ gap: 12 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
              <Avatar name={founder.name} size={62} />
              <View style={{ flex: 1, gap: 5, alignItems: 'flex-start' }}>
                <Text variant="h2">{founder.name}</Text>
                <Badge>{founder.title}</Badge>
              </View>
            </View>
            {founder.bio.map((p) => (
              <Text key={p} variant="small">
                {p}
              </Text>
            ))}
            <Text variant="h3" color={colors.royal}>
              “{founder.quote}”
            </Text>
          </Card>
        </Section>
      )}
      <CallToAction title="Ready to build your digital identity?" text="Make your first card in minutes. It’s free to start." />
    </InfoPage>
  )
}
