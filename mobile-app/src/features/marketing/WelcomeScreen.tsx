import { useState } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { FadeIn, FadeInDown, FadeInUp } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/Button'
import { Card, IconTile, ListRow } from '@/components/ui/Card'
import { categoryIcon } from '@/components/ui/CategoryIcon'
import { Float } from '@/components/ui/Float'
import { MAX_WIDTH } from '@/components/ui/FormScroll'
import { ArrowRight, Check, Contact, CreditCard, FileText, Info, Mail, QrCode, ScanLine, ShieldCheck, Sparkles, Store, UserRound } from '@/components/ui/icons'
import { Logo } from '@/components/ui/Logo'
import { MotionView } from '@/components/ui/MotionView'
import { ClockStrip, PageClock } from '@/components/ui/PageClock'
import { Press } from '@/components/ui/Press'
import { Text } from '@/components/ui/Text'
import { businessCategories, homeFaq, landingSteps, offerings } from '@/content/landingContent'
import { hero } from '@/content/siteContent'
import { DesignPreview } from '@/features/templates/DesignPreview'
import { DesignThumb } from '@/features/templates/DesignThumb'
import { sampleBusiness, sampleSource } from '@/features/templates/samples'
import { colors, GUTTER, gradients, radius, shadow } from '@/theme'
import type { TemplateInfo } from '@/types/api'
import { CallToAction, Faq, Section, Steps } from './parts'

type Showcase = Pick<TemplateInfo, 'key' | 'audience' | 'category'> & { name: string }

/** A cross-section of the real designs, drawn with sample content. */
const SHOWCASE: Showcase[] = [
  { key: 'restaurant-pro', name: 'Restaurant Pro', audience: 'Business' },
  { key: 'executive-elite', name: 'Executive Elite', audience: 'Personal' },
  { key: 'creator-studio', name: 'Creator Studio', audience: 'Personal' },
  { key: 'business-signature', name: 'Business Signature', audience: 'Business' },
  { key: 'luxury-personal', name: 'Luxury Personal', audience: 'Personal' },
  { key: 'portfolio-pro', name: 'Portfolio Pro', audience: 'Personal' },
  { key: 'corporate-enterprise', name: 'Corporate Enterprise', audience: 'Business' },
  { key: 'professional-profile', name: 'Professional Profile', audience: 'Personal' },
]

const TRUST = [
  { icon: ScanLine, text: 'No app needed to scan' },
  { icon: ShieldCheck, text: 'Your QR never changes' },
  { icon: Contact, text: 'One-tap save contact' },
]

const sourceOf = (t: Showcase) => sampleSource({ key: t.key, category: t.category })
const shopOf = (t: Showcase) => (t.audience === 'Business' ? sampleBusiness(t.key) : null)

/** First thing people see before signing in. */
export function WelcomeScreen() {
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const [preview, setPreview] = useState<Showcase | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const phone = Math.min(150, width * 0.38)

  return (
    <View style={{ flex: 1, backgroundColor: colors.mist }}>
      <PageClock style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 26 }} scrollEventThrottle={32} onScroll={(e) => setScrolled(e.nativeEvent.contentOffset.y > 6)}>
        <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.hero, { paddingTop: insets.top + 12 }]}>
          <View style={styles.ring} />
          <View style={[styles.ring, styles.goldRing]} />
          <View style={styles.column}>
            <View style={styles.top}>
              <Logo size={32} color={colors.white} />
              <Button size="sm" variant="light" onPress={() => router.push('/login')}>
                Log in
              </Button>
            </View>
            <MotionView entering={FadeInDown.duration(500)} style={{ gap: 12, marginTop: 24 }}>
              <View style={styles.pill}>
                <Sparkles size={13} color={colors.gold} />
                <Text variant="caption" weight="semibold" color="#f0e7fb" numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75} style={{ flexShrink: 1 }}>
                  {hero.pill}
                </Text>
              </View>
              <Text variant="display" size={37} color={colors.white} accessibilityRole="header">
                {hero.titleStart.replace('. ', '.\n')}
                {'\n'}
                <Text variant="display" size={37} color={colors.gold} accessibilityRole={undefined}>
                  {hero.titleEnd}
                </Text>
              </Text>
              <Text color="#dccff0">One permanent QR code for every side of your work. Update your profile any time — it never needs reprinting.</Text>
            </MotionView>
          </View>
          <View style={styles.stage}>
            <Float distance={9} duration={2900} style={{ marginTop: 34, transform: [{ rotate: '-5deg' }] }}>
              <Phone width={phone} design={SHOWCASE[1]!} onPress={setPreview} />
            </Float>
            <Float distance={11} duration={3300} delay={300} style={{ marginLeft: -14, zIndex: 2 }}>
              <Phone width={phone * 1.08} design={SHOWCASE[0]!} onPress={setPreview} />
            </Float>
            <MotionView entering={FadeInUp.delay(500).duration(500)} style={styles.scanNote}>
              <QrCode size={18} color={colors.purple} />
              <Text variant="caption" weight="semibold" color={colors.text}>
                Scan → open → connect
              </Text>
            </MotionView>
          </View>
        </LinearGradient>

        <View style={[styles.column, { gap: 34, paddingHorizontal: GUTTER, marginTop: 24 }]}>
          <View style={{ gap: 10 }}>
            <Button size="lg" icon={UserRound} iconRight={ArrowRight} onPress={() => router.push('/register')}>
              Create a personal profile
            </Button>
            <Button size="lg" variant="outline" icon={Store} iconRight={ArrowRight} onPress={() => router.push('/register?type=business')}>
              Create a business page
            </Button>
            <Button variant="ghost" icon={ScanLine} onPress={() => router.push('/scan')}>
              Scan a Quiree code
            </Button>
          </View>

          <View style={{ flexDirection: 'row' }}>
            {TRUST.map((t) => (
              <View key={t.text} style={styles.trust}>
                <IconTile icon={t.icon} size={42} />
                <Text variant="caption" weight="medium" align="center" color={colors.text}>
                  {t.text}
                </Text>
              </View>
            ))}
          </View>

          <Section eyebrow="Designs" title="Designs people remember" text="These are the app’s real designs with sample details. Tap one to see it at full size." />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} snapToInterval={176} decelerationRate="fast" contentContainerStyle={{ gap: 16, paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 18 }}>
          {SHOWCASE.map((t, i) => (
            <MotionView key={t.key} entering={FadeIn.delay(i * 60)} style={{ alignItems: 'center', gap: 10 }}>
              <Phone width={160} design={t} onPress={setPreview} delay={250 + i * 220} />
              <Text variant="label">{t.name}</Text>
            </MotionView>
          ))}
        </ScrollView>

        <View style={[styles.column, { gap: 34, paddingHorizontal: GUTTER, marginTop: 16 }]}>
          <Section eyebrow="How it works" title="Ready in three steps">
            <Card>
              <Steps items={landingSteps} />
            </Card>
          </Section>

          <Section eyebrow="Two experiences" title="For you or for your business" text="Personal and business are separate accounts, each with its own login and dashboard.">
            <Offer kind="personal" />
            <Offer kind="business" />
          </Section>

          <Section eyebrow="Businesses" title="Made for shops like yours">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 9 }}>
              {businessCategories.map((c) => {
                const Icon = categoryIcon(c.icon)
                return (
                  <View key={c.key} style={styles.category}>
                    <Icon size={16} color={colors.purple} />
                    <Text variant="label">{c.name}</Text>
                  </View>
                )
              })}
            </View>
          </Section>

          <Section eyebrow="Questions" title="Good to know">
            <Faq items={homeFaq} />
          </Section>

          <CallToAction title="Your digital identity starts here" text="Create your profile in minutes. It’s free to start." />

          <Card list>
            <ListRow icon={Sparkles} title="All features" onPress={() => router.push('/features')} />
            <ListRow icon={CreditCard} title="Plans and prices" onPress={() => router.push('/pricing')} />
            <ListRow icon={Info} title="About Quiree" onPress={() => router.push('/about')} />
            <ListRow icon={Mail} title="Contact us" onPress={() => router.push('/contact')} />
            <ListRow icon={FileText} title="Privacy & terms" onPress={() => router.push('/privacy')} last />
          </Card>
        </View>
      </ScrollView>
      <ClockStrip show={scrolled} />
      <View style={[styles.bar, { paddingBottom: insets.bottom + 11 }]}>
        <View style={[styles.column, { flexDirection: 'row', gap: 10 }]}>
          <Button variant="secondary" style={{ flex: 1 }} onPress={() => router.push('/login')}>
            Log in
          </Button>
          <Button style={{ flex: 1.7 }} onPress={() => router.push('/register')}>
            Create free account
          </Button>
        </View>
      </View>
      <DesignPreview template={preview && { key: preview.key, audience: preview.audience }} source={preview && sourceOf(preview)} business={preview && shopOf(preview)} onClose={() => setPreview(null)} />
    </View>
  )
}

/** Phone frame with a live design inside. */
function Phone({ width, design, onPress, delay }: { width: number; design: Showcase; onPress: (t: Showcase) => void; delay?: number }) {
  const inner = width - 12
  return (
    <Press onPress={() => onPress(design)} accessibilityLabel={`Preview the ${design.name} design`} style={[styles.phone, { width }]}>
      <View style={styles.screen}>
        <DesignThumb template={design} source={sourceOf(design)} business={shopOf(design)} width={inner} height={inner * 1.92} delay={delay} />
      </View>
    </Press>
  )
}

function Offer({ kind }: { kind: 'personal' | 'business' }) {
  const o = offerings[kind]
  const business = kind === 'business'
  return (
    <Card tone={business ? 'gold' : 'plain'} style={{ gap: 13 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconTile icon={business ? Store : UserRound} size={46} gold={business} />
        <View style={{ flex: 1 }}>
          <Text variant="h2">{o.title}</Text>
          <Text variant="caption">{o.tagline}</Text>
        </View>
      </View>
      <Text variant="small">{o.description}</Text>
      {o.points.map((p) => (
        <View key={p} style={{ flexDirection: 'row', gap: 9 }}>
          <Check size={17} color={business ? colors.goldDeep : colors.purple} style={{ marginTop: 1 }} />
          <Text variant="small" color={colors.text} style={{ flex: 1 }}>
            {p}
          </Text>
        </View>
      ))}
      <Button variant={business ? 'premium' : 'primary'} iconRight={ArrowRight} onPress={() => router.push(business ? '/register?type=business' : '/register')}>
        {business ? 'Start a business page' : 'Start a personal profile'}
      </Button>
    </Card>
  )
}

const styles = StyleSheet.create({
  column: { width: '100%', maxWidth: MAX_WIDTH, alignSelf: 'center' },
  hero: { paddingHorizontal: GUTTER, borderBottomLeftRadius: 38, borderBottomRightRadius: 38, overflow: 'hidden' },
  ring: { position: 'absolute', width: 340, height: 340, borderRadius: 170, borderWidth: 50, borderColor: 'rgba(255,255,255,0.05)', right: -130, top: -60 },
  goldRing: { width: 190, height: 190, borderWidth: 2, borderColor: 'rgba(212,169,79,0.35)', right: undefined, left: -70, top: 330 },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 7, alignSelf: 'flex-start', maxWidth: '100%', paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.12)' },
  stage: { flexDirection: 'row', justifyContent: 'center', marginTop: 28, marginBottom: 30 },
  scanNote: { position: 'absolute', bottom: 4, zIndex: 3, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 15, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: colors.white, ...shadow.md },
  phone: { padding: 6, borderRadius: 26, backgroundColor: '#1a0f26', ...shadow.lg },
  screen: { borderRadius: 20, overflow: 'hidden' },
  trust: { flex: 1, alignItems: 'center', gap: 8, paddingHorizontal: 5 },
  category: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, paddingVertical: 10, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  bar: { paddingTop: 11, paddingHorizontal: GUTTER, backgroundColor: colors.white, borderTopWidth: 1, borderTopColor: colors.border },
})
