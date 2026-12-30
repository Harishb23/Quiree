import { useState } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { router } from 'expo-router'
import { FadeInDown, LinearTransition } from 'react-native-reanimated'
import { getErrorMessage } from '@/api/client'
import { modesApi, profileApi } from '@/api/endpoints'
import { Button, IconButton } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Toggle } from '@/components/ui/Controls'
import { Alert, Badge, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { Crown, Ellipsis, Eye, Palette, Pencil, Plus, Star, Trash2, WandSparkles } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useUi } from '@/context/UiContext'
import { FirstCard } from '@/features/profile/FirstCard'
import { DesignPreview } from '@/features/templates/DesignPreview'
import { sourceOf, type PreviewSource } from '@/features/templates/useTemplateWorkspace'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useSubscription } from '@/hooks/useSubscription'
import { modeTypes } from '@/lib/modeTypes'
import { DEFAULT_TEMPLATE_KEY } from '@/profile/registry'
import { colors } from '@/theme'
import type { ModeSummary } from '@/types/api'
import { CardPicture } from './CardPicture'

const edit = (m: ModeSummary, section = '') => router.push(`/personal/mode/${m.id}${section && `?section=${section}`}` as never)

/** Every card with its picture: change it, show or hide it, or choose which one the QR code opens with. */
export function ModesScreen() {
  const ui = useUi()
  const { entitlements } = useSubscription()
  const { data, error, loading, reload, setData } = useAsync(() => modesApi.list(), [], 'modes')
  const profile = useAsync(() => profileApi.get(), [], 'profile')
  const [busy, setBusy] = useState<string | null>(null)
  const [preview, setPreview] = useState<PreviewSource | null>(null)
  useReloadOnFocus(() => Promise.all([reload(), profile.reload()]))
  const list = data ?? []
  const full = !!entitlements && list.length >= entitlements.maxModes

  async function run(id: string, action: () => Promise<void>) {
    setBusy(id)
    try {
      await action()
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  const togglePublished = (m: ModeSummary, isPublished: boolean) =>
    run(m.id, async () => {
      const updated = await modesApi.setPublished(m.id, isPublished)
      setData((all) => (all ?? []).map((x) => (x.id === updated.id ? updated : x)))
      ui.toast.success(isPublished ? `Others can see ${m.modeName} now.` : `${m.modeName} is hidden from others.`)
    })

  const openPreview = (m: ModeSummary) =>
    run(m.id, async () => {
      setPreview(sourceOf(await modesApi.preview(m.id)))
    })

  async function more(m: ModeSummary) {
    const choice = await ui.choose({
      title: m.modeName,
      choices: [
        ...(m.isDefault ? [] : [{ value: 'default' as const, label: 'Show this card first', hint: 'Your QR code opens with it.', icon: Star }]),
        { value: 'colours', label: 'Colours, fonts and background', icon: WandSparkles },
        { value: 'delete', label: 'Delete card', icon: Trash2, danger: true },
      ],
    })
    if (choice === 'colours') router.push(`/personal/appearance/${m.id}` as never)
    if (choice === 'default')
      void run(m.id, async () => {
        setData(await modesApi.setDefault(m.id))
        ui.toast.success(`Your QR code now opens ${m.modeName} first.`)
      })
    if (choice === 'delete') {
      const ok = await ui.confirm({
        title: 'Delete this card?',
        message: `${m.modeName} and everything you wrote on it will be deleted for good. Your QR code stays the same and opens your other cards.`,
        confirmLabel: 'Delete card',
        danger: true,
      })
      if (ok)
        void run(m.id, async () => {
          await modesApi.remove(m.id)
          ui.toast.success('Card deleted.')
          await reload()
        })
    }
  }

  // On the smallest phones the words need all of the room.
  const roomy = useWindowDimensions().width >= 350
  const add = () => router.push(full ? '/personal/subscription?plan=pro' : '/personal/mode/new')

  return (
    <Screen
      inTabs
      title="My cards"
      subtitle={entitlements ? `${list.length} of ${entitlements.maxModes} used on ${entitlements.planName}` : undefined}
      onRefresh={() => Promise.all([reload(), profile.reload()])}
      actions={
        <Button size="sm" icon={full ? Crown : Plus} variant={full ? 'premium' : 'primary'} onPress={add}>
          {full ? 'Upgrade' : 'New card'}
        </Button>
      }
    >
      {list.length > 0 && <Text variant="small">Each card shows one side of your work. They all share your one QR code.</Text>}
      {full && (
        <Alert tone="info" action={<Button size="sm" variant="secondary" onPress={add}>See plans</Button>}>
          All {entitlements!.maxModes} cards of the {entitlements!.planName} plan are in use. A bigger plan has room for more.
        </Alert>
      )}
      {error && !data ? (
        <ErrorState message={error} onRetry={() => void reload()} />
      ) : loading && !data ? (
        <SkeletonList rows={3} height={190} />
      ) : list.length === 0 ? (
        <FirstCard />
      ) : (
        list.map((m, i) => (
          <MotionView key={m.id} entering={FadeInDown.delay(Math.min(i, 6) * 60).duration(360)} layout={LinearTransition}>
            <Card style={{ gap: 14 }}>
              <View style={{ flexDirection: 'row', gap: 14 }}>
                <Press onPress={() => edit(m)} accessibilityLabel={`Edit ${m.modeName}`} scaleTo={0.97} style={[styles.picture, !m.isPublished && { opacity: 0.5 }]}>
                  <CardPicture card={m} stamp={profile.data?.updatedAt} width={WIDTH - 4} height={HEIGHT - 4} delay={Math.min(i, 6) * 90} />
                </Press>
                <View style={{ flex: 1, minWidth: 0, gap: 7 }}>
                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <Text variant="h3" size={17} numberOfLines={2}>
                        {m.modeName}
                      </Text>
                      <Text variant="small" numberOfLines={2}>
                        {m.designation || modeTypes[m.modeType].label}
                      </Text>
                    </View>
                    <IconButton icon={Ellipsis} label={`More options for ${m.modeName}`} tone="outline" size={36} disabled={busy === m.id} onPress={() => void more(m)} />
                  </View>
                  {m.isDefault && list.length > 1 && (
                    <Badge tone="gold" icon={Star}>
                      Shown first
                    </Badge>
                  )}
                  <View style={styles.visible}>
                    <Text variant="small" style={{ flex: 1 }}>
                      {m.isPublished ? 'Others can see it' : 'Hidden from others'}
                    </Text>
                    <Toggle checked={m.isPublished} disabled={busy === m.id} label={`Show ${m.modeName} to others`} onChange={(v) => void togglePublished(m, v)} />
                  </View>
                </View>
              </View>
              <View style={{ flexDirection: 'row', gap: 9 }}>
                <Button size="sm" icon={roomy ? Pencil : undefined} style={{ flex: 1 }} onPress={() => edit(m)}>
                  Edit
                </Button>
                <Button size="sm" variant="secondary" icon={roomy ? Palette : undefined} accessibilityLabel={`Change the design of ${m.modeName}`} style={{ flex: 1 }} onPress={() => edit(m, 'design')}>
                  Design
                </Button>
                <Button size="sm" variant="secondary" icon={roomy ? Eye : undefined} accessibilityLabel={`Look at ${m.modeName}`} style={{ flex: 1 }} disabled={busy === m.id} onPress={() => void openPreview(m)}>
                  View
                </Button>
              </View>
            </Card>
          </MotionView>
        ))
      )}
      {list.length > 0 && (
        <Text variant="caption" align="center">
          On the website, cards are called “profile modes”.
        </Text>
      )}
      <DesignPreview template={preview && { key: preview.mode.templateKey ?? DEFAULT_TEMPLATE_KEY, audience: 'Personal' }} source={preview} onClose={() => setPreview(null)} />
    </Screen>
  )
}

const WIDTH = 88
const HEIGHT = 132

const styles = StyleSheet.create({
  picture: { width: WIDTH, height: HEIGHT, borderRadius: 14, borderWidth: 2, borderColor: colors.border, overflow: 'hidden', backgroundColor: colors.white },
  visible: { flex: 1, flexDirection: 'row', alignItems: 'flex-end', gap: 10 },
})
