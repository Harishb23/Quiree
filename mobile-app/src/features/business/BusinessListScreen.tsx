import { useCallback } from 'react'
import { StyleSheet, View } from 'react-native'
import { router, useFocusEffect } from 'expo-router'
import { FadeInDown } from 'react-native-reanimated'
import { businessApi } from '@/api/businessApi'
import { Avatar, Img } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Card, IconTile, ListRow } from '@/components/ui/Card'
import { categoryIcon } from '@/components/ui/CategoryIcon'
import { Badge, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { Crown, ExternalLink, History, Palette, Plus, QrCode, ScanLine, Settings } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { ROLE_LABELS } from '@/lib/business'
import { colors } from '@/theme'
import type { BusinessSummary } from '@/types/business'
import { FirstShop } from './FirstShop'

let started = false

function create() {
  started = true // Coming back from the form, they want this list and not to be sent on.
  router.push('/manage/new')
}

/** Every business the user owns or helps to run. */
export function BusinessListScreen() {
  const { user } = useAuth()
  const list = useAsync(() => businessApi.mine(), [], 'businesses')
  useReloadOnFocus(list.reload)
  const businesses = list.data
  // Someone with a single shop starts inside it. Only once: "back" still leads to this list.
  const only = businesses?.length === 1 ? businesses[0]!.id : null
  const some = !!businesses?.length
  useFocusEffect(
    useCallback(() => {
      if (started || !some) return
      started = true
      if (only) router.push(`/manage/${only}` as never)
    }, [some, only]),
  )
  return (
    <Screen
      title="My businesses"
      subtitle="Each has its own QR code"
      onRefresh={list.reload}
      actions={
        <>
          {!!businesses?.length && (
            <Button size="sm" icon={Plus} accessibilityLabel="Make another business page" onPress={create}>
              New
            </Button>
          )}
          <Press onPress={() => router.push('/manage/account' as never)} accessibilityLabel="Account and help">
            <Avatar name={user?.fullName ?? ''} src={user?.photoUrl} size={42} />
          </Press>
        </>
      }
    >
      {!businesses ? (
        list.error ? (
          <ErrorState message={list.error} onRetry={() => void list.reload()} />
        ) : (
          <SkeletonList rows={3} height={150} />
        )
      ) : businesses.length === 0 ? (
        <FirstShop onStart={create} />
      ) : (
        businesses.map((b, i) => <BusinessCard key={b.id} business={b} index={i} />)
      )}
      {!!businesses && (
        <Card list>
          <ListRow icon={ScanLine} title="Scan a code" subtitle="Open someone’s profile or shop" onPress={() => router.push('/scan')} />
          <ListRow icon={History} title="Recently opened" subtitle="Profiles and shops you looked at" onPress={() => router.push('/recent')} />
          <ListRow icon={Palette} title="Designs" subtitle="Choose how your page looks" onPress={() => router.push('/manage/templates' as never)} />
          <ListRow icon={Crown} gold title="Plans & billing" onPress={() => router.push('/manage/subscription')} last />
        </Card>
      )}
    </Screen>
  )
}

function BusinessCard({ business: b, index }: { business: BusinessSummary; index: number }) {
  const published = b.status === 'Published'
  const open = (path = '') => router.push(`/manage/${b.id}${path}` as never)
  return (
    <MotionView entering={FadeInDown.delay(Math.min(index, 6) * 60).duration(360)}>
      <Card style={{ gap: 14 }}>
        <Press onPress={() => open()} accessibilityLabel={`Manage ${b.name}`} scaleTo={0.985} style={styles.top}>
          {b.logoUrl ? <Img src={b.logoUrl} style={styles.logo} /> : <IconTile icon={categoryIcon(b.categoryIcon)} size={54} />}
          <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
            <Text variant="h3" size={17} weight="bold" numberOfLines={1}>
              {b.name}
            </Text>
            <Text variant="small" numberOfLines={1}>
              {[b.categoryName, b.city].filter(Boolean).join(' · ')}
            </Text>
            <View style={{ flexDirection: 'row', gap: 6, marginTop: 3 }}>
              <Badge tone={published ? 'green' : 'gray'}>{published ? 'Online' : 'Draft'}</Badge>
              {b.myRole !== 'Owner' && <Badge tone="violet">{ROLE_LABELS[b.myRole].label}</Badge>}
            </View>
          </View>
        </Press>
        <View style={styles.actions}>
          <Button size="sm" icon={Settings} style={{ flex: 1 }} onPress={() => open()}>
            Manage
          </Button>
          <Button size="sm" variant="secondary" icon={QrCode} accessibilityLabel={`QR code of ${b.name}`} style={{ flex: 0.8 }} onPress={() => open('/qr')}>
            QR
          </Button>
          {published && (
            <Button size="sm" variant="outline" icon={ExternalLink} accessibilityLabel={`See the page of ${b.name}`} style={{ flex: 0.8 }} onPress={() => router.push(`/business/${b.slug}?from=app` as never)}>
              View
            </Button>
          )}
        </View>
      </Card>
    </MotionView>
  )
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  logo: { width: 54, height: 54, borderRadius: 14, borderWidth: 1, borderColor: colors.border },
  actions: { flexDirection: 'row', gap: 8 },
})
