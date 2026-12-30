import { StyleSheet, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { router } from 'expo-router'
import { FadeInDown } from 'react-native-reanimated'
import { dashboardApi, modesApi, profileApi } from '@/api/endpoints'
import { NextSteps } from '@/components/NextSteps'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, IconTile, ListRow, SectionTitle } from '@/components/ui/Card'
import { Alert, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { ChevronRight, Crown, ExternalLink, Palette, Pencil, QrCode, ScanLine, Share2, ShieldCheck, type LucideIcon } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useUi } from '@/context/UiContext'
import { CardRow } from '@/features/modes/CardRow'
import { FillCard } from '@/features/modes/FillCard'
import { RecentRow } from '@/features/scan/RecentScreen'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { formatDate, plural } from '@/lib/format'
import { modeTypes } from '@/lib/modeTypes'
import { profileProgress } from '@/lib/nextSteps'
import { displayUrl } from '@/lib/url'
import { BrandedQrTile } from '@/qr/BrandedQr'
import { colors, gradients, radius, shadow } from '@/theme'
import type { CurrentUser, DashboardOverview } from '@/types/api'
import { FirstCard } from './FirstCard'
import { ProfileAnalytics } from './ProfileAnalytics'
import { useShareProfile } from './useShareProfile'

function planHint({ subscription: plan, subscriptionStatus: status }: DashboardOverview): string {
  if (plan.allFeaturesUnlocked) return 'All features unlocked'
  if (status?.renewalDate) return `${status.displayStatus === 'Cancelled' ? 'Ends' : 'Renew by'} ${formatDate(status.renewalDate)}`
  return plan.isPaid ? 'Active subscription' : `Room for ${plural(plan.maxModes, 'card')}`
}

/** Home of a personal account: the QR code, what to do next and the cards behind the code. */
export function OverviewScreen() {
  const { user } = useAuth()
  const ui = useUi()
  const overview = useAsync(() => dashboardApi.overview(), [], 'overview')
  const profile = useAsync(() => profileApi.get(), [], 'profile')
  const cards = useAsync(() => modesApi.list(), [], 'modes')
  const reload = () => Promise.all([overview.reload(), profile.reload(), cards.reload()])
  useReloadOnFocus(reload)
  if (!user) return null
  const o = overview.data
  const list = cards.data
  const empty = list?.length === 0

  async function changeDesign() {
    const all = list ?? []
    const id = all.length > 1 ? await ui.choose({ title: 'Which card?', choices: all.map((c) => ({ value: c.id, label: c.modeName, hint: c.templateName ?? undefined, icon: modeTypes[c.modeType].icon })) }) : all[0]?.id
    if (id) router.push(`/personal/mode/${id}?section=design` as never)
  }

  return (
    <Screen
      inTabs
      onRefresh={reload}
      header={
        <View style={{ flex: 1 }}>
          <Text variant="h1" size={22} numberOfLines={1}>
            Hello, {user.fullName.split(' ')[0]}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            One QR code for every side of your work
          </Text>
        </View>
      }
      actions={
        <Press onPress={() => router.push('/personal/profile')} accessibilityLabel="My profile">
          <Avatar name={user.fullName} src={user.photoUrl} size={42} />
        </Press>
      }
    >
      <MotionView entering={FadeInDown.duration(420)}>{empty ? <FirstCard /> : <QrHero user={user} />}</MotionView>

      {o && !o.isPublic && (
        <Alert tone="info" action={<Button size="sm" variant="secondary" onPress={() => router.push('/personal/settings')}>Open settings</Button>}>
          Your profile is private at the moment, so others can’t open it.
        </Alert>
      )}

      {!empty && (
        <View style={{ flexDirection: 'row' }}>
          <Quick icon={ExternalLink} label="See my page" onPress={() => router.push(`/p/${user.publicSlug}?from=app` as never)} />
          <Quick icon={Pencil} label="My details" onPress={() => router.push('/personal/profile')} />
          <Quick icon={Palette} label="Design" onPress={() => void changeDesign()} />
          <Quick icon={ScanLine} label="Scan a code" onPress={() => router.push('/scan')} />
        </View>
      )}

      {!empty && list && profile.data && <NextSteps name="steps-hidden" title="Finish your profile" progress={profileProgress(profile.data, list.length)} />}

      {!list ? (
        cards.error ? (
          <ErrorState message={cards.error} onRetry={() => void reload()} />
        ) : (
          <SkeletonList rows={1} height={230} />
        )
      ) : (
        !empty && (
          <View style={{ gap: 10 }}>
            <SectionTitle
              title="My cards"
              action={
                <Button size="sm" variant="ghost" iconRight={ChevronRight} onPress={() => router.navigate('/personal/modes')}>
                  See all
                </Button>
              }
            />
            <CardRow cards={list} stamp={profile.data?.updatedAt} full={!!o && list.length >= o.subscription.maxModes} />
          </View>
        )
      )}

      {list && <FillCard cards={list} />}

      <RecentRow />

      <Card list>
        {empty && <ListRow icon={ScanLine} title="Scan a code" subtitle="Open someone’s profile or shop" onPress={() => router.push('/scan')} />}
        <ListRow icon={Crown} gold title={o ? `${o.subscription.planName} plan` : 'Your plan'} subtitle={o && planHint(o)} onPress={() => router.push('/personal/subscription')} last />
      </Card>

      {!!list?.length && <ProfileAnalytics />}
    </Screen>
  )
}

function QrHero({ user }: { user: CurrentUser }) {
  const share = useShareProfile()
  const show = () => router.push(`/q/${user.publicSlug}` as never)
  return (
    <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <View style={styles.ring} />
      <View style={styles.heroRow}>
        <Press onPress={show} accessibilityLabel="Show my QR code full screen" style={styles.qr}>
          <BrandedQrTile url={user.publicUrl} width={112} />
        </Press>
        <View style={{ flex: 1, gap: 7 }}>
          <View style={styles.permanent}>
            <ShieldCheck size={13} color={colors.gold} />
            <Text variant="caption" weight="semibold" color={colors.gold} style={{ flexShrink: 1 }}>
              Permanent QR code
            </Text>
          </View>
          <Text variant="h2" color={colors.white} numberOfLines={2}>
            {user.fullName}
          </Text>
          <Text variant="caption" color="#d9cbee" numberOfLines={2}>
            {displayUrl(user.publicUrl)}
          </Text>
        </View>
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button variant="light" icon={QrCode} style={{ flex: 1 }} onPress={show}>
          Show QR
        </Button>
        <Button variant="premium" icon={Share2} style={{ flex: 1 }} onPress={() => void share()}>
          Share
        </Button>
      </View>
    </LinearGradient>
  )
}

function Quick({ icon, label, onPress }: { icon: LucideIcon; label: string; onPress: () => void }) {
  return (
    <Press onPress={onPress} style={styles.quick}>
      <IconTile icon={icon} size={50} style={{ backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border, ...shadow.sm }} />
      <Text variant="caption" weight="medium" align="center" color={colors.text} maxFontSizeMultiplier={1.2}>
        {label}
      </Text>
    </Press>
  )
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, padding: 18, gap: 18, overflow: 'hidden', ...shadow.lg },
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  qr: { borderRadius: 14, overflow: 'hidden', backgroundColor: colors.white },
  ring: { position: 'absolute', width: 240, height: 240, borderRadius: 120, borderWidth: 34, borderColor: 'rgba(255,255,255,0.06)', right: -90, top: -90 },
  permanent: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  quick: { flex: 1, alignItems: 'center', gap: 7, paddingHorizontal: 2 },
})
