import { useMemo, useState } from 'react'
import { FlatList, RefreshControl, StyleSheet, useWindowDimensions, View } from 'react-native'
import { router } from 'expo-router'
import { Button, IconButton } from '@/components/ui/Button'
import { ChipTabs } from '@/components/ui/Controls'
import { EmptyState, ErrorState, Skeleton } from '@/components/ui/Feedback'
import { SearchField, SelectField } from '@/components/ui/Field'
import { Check, Eye, Lock, Plus, SearchX, WandSparkles } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useReloadOnFocus } from '@/hooks/useAsync'
import { suitsAccount, templateTier, tierLabel } from '@/lib/entitlements'
import { colors, GUTTER, radius, shadow } from '@/theme'
import type { TemplateInfo } from '@/types/api'
import { DesignPreview } from './DesignPreview'
import { DesignThumb } from './DesignThumb'
import { CATEGORY_LABELS, filterTemplates, MARKETPLACE_FILTERS, type MarketplaceFilter } from './filters'
import { PlanBadge } from './PlanBadge'
import { UpgradeSheet } from './UpgradeSheet'
import { useTemplates, useTemplateWorkspace, type TemplateWorkspace } from './useTemplateWorkspace'

const GAP = 12

/** Template gallery for personal profiles and business pages. */
export function TemplatesScreen({ base, inTabs = false }: { base: string; inTabs?: boolean }) {
  const { data: all, error, reload } = useTemplates()
  const ws = useTemplateWorkspace()
  const templates = useMemo(() => all?.filter((t) => suitsAccount(t, ws.isBusiness)), [all, ws.isBusiness])
  const [filter, setFilter] = useState<MarketplaceFilter>('all')
  const [query, setQuery] = useState('')
  const [live, setLive] = useState<TemplateInfo | null>(null)
  const [upgrade, setUpgrade] = useState<TemplateInfo | null>(null)
  const [showUpgrade, setShowUpgrade] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const { width } = useWindowDimensions()

  // A design may have been applied from its details page, and the photo or texts in the previews may have changed.
  useReloadOnFocus(ws.reload)

  const columns = width >= 1000 ? 4 : width >= 680 ? 3 : 2
  const cardWidth = Math.floor((Math.min(width, 1100) - GUTTER * 2 - GAP * (columns - 1)) / columns)
  const visible = useMemo(() => filterTemplates(templates ?? [], filter, query), [templates, filter, query])
  const chips = useMemo(
    () =>
      MARKETPLACE_FILTERS.flatMap((f) => {
        const count = templates && filterTemplates(templates, f.value, '').length
        const byPlan = ['all', 'free', 'premium'].includes(f.value)
        // A filter that finds nothing for this account isn't offered.
        return count || (byPlan && !templates?.length) ? [byPlan ? { ...f, count } : f] : []
      }),
    [templates],
  )

  const create = (design?: string) => router.push((ws.isBusiness ? '/manage/new' : `/personal/mode/new${design ? `?design=${design}` : ''}`) as never)
  const openDetails = (t: TemplateInfo) => router.push({ pathname: `${base}/template/${t.key}`, params: ws.targetId ? { target: ws.targetId } : {} } as never)

  async function use(t: TemplateInfo) {
    const result = await ws.use(t)
    if (result === 'locked') {
      setUpgrade(t)
      setShowUpgrade(true)
    }
    if (result === 'no-target') create(t.key)
  }

  async function refresh() {
    setRefreshing(true)
    await Promise.all([reload(), ws.reload()])
    setRefreshing(false)
  }

  const header = (
    <View style={{ gap: 14, paddingBottom: 14 }}>
      {ws.targets && ws.targets.length > 0 && (
        <SelectField label={ws.isBusiness ? 'For which shop?' : 'For which card?'} hint="Switching designs never changes your QR code." value={ws.targetId} onChange={ws.setTargetId} options={ws.targets} />
      )}
      {ws.targets?.length === 0 && (
        <Button icon={Plus} variant="secondary" onPress={() => create()}>
          {ws.isBusiness ? 'Make your business page' : 'Create your card'}
        </Button>
      )}
      <SearchField value={query} onChangeText={setQuery} placeholder="Search designs" />
      <ChipTabs options={chips} value={filter} onChange={setFilter} />
    </View>
  )

  return (
    <Screen title="Designs" subtitle={ws.targets?.length ? 'Shown with your own details' : 'Shown with sample details'} back={inTabs ? undefined : base} scroll={false} inTabs={inTabs}>
      <FlatList
        // The number of columns can only change with a fresh list (turning a tablet).
        key={columns}
        data={visible}
        numColumns={columns}
        keyExtractor={(t) => t.key}
        ListHeaderComponent={header}
        columnWrapperStyle={{ gap: GAP }}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={4}
        maxToRenderPerBatch={2}
        windowSize={5}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void refresh()} tintColor={colors.purple} colors={[colors.purple]} />}
        ListEmptyComponent={
          error ? (
            <ErrorState message={error} onRetry={() => void reload()} />
          ) : !templates ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: GAP }}>
              {[0, 1, 2, 3].map((i) => (
                <Skeleton key={i} width={cardWidth} height={cardWidth * 1.4 + 96} rounded={radius.lg} />
              ))}
            </View>
          ) : (
            <EmptyState
              icon={SearchX}
              title="No designs match"
              text="Try another category or a different search."
              action={
                <Button
                  variant="secondary"
                  onPress={() => {
                    setFilter('all')
                    setQuery('')
                  }}
                >
                  Show all designs
                </Button>
              }
            />
          )
        }
        renderItem={({ item, index }) => (
          <TemplateCard
            template={item}
            ws={ws}
            width={cardWidth}
            delay={60 + (index % 6) * 70}
            onDetails={() => openDetails(item)}
            onPreview={() => setLive(item)}
            onUse={() => void use(item)}
          />
        )}
      />
      <DesignPreview template={live} source={live && ws.sourceFor(live)} business={live && ws.businessFor(live.key)} onClose={() => setLive(null)} />
      <UpgradeSheet open={showUpgrade} onClose={() => setShowUpgrade(false)} tier={upgrade ? templateTier(upgrade) : 'Pro'} name={upgrade?.name} />
    </Screen>
  )
}

function TemplateCard({ template: t, ws, width, delay, onDetails, onPreview, onUse }: {
  template: TemplateInfo
  ws: TemplateWorkspace
  width: number
  delay: number
  onDetails: () => void
  onPreview: () => void
  onUse: () => void
}) {
  const tier = templateTier(t)
  const forMe = (t.audience === 'Business') === ws.isBusiness
  const selected = forMe && t.key === ws.selectedKey
  const height = Math.round(width * 1.4)
  return (
    <View style={[styles.card, { width }, selected && { borderColor: colors.purple }]}>
      <View>
        <Press onPress={onDetails} accessibilityLabel={`View details of ${t.name}`} scaleTo={0.985}>
          <DesignThumb template={t} source={ws.sourceFor(t)} business={t.audience === 'Business' ? ws.businessFor(t.key) : null} width={width - 2} height={height} delay={delay} />
        </Press>
        <IconButton icon={Eye} label={`Live preview of ${t.name}`} size={38} iconSize={18} onPress={onPreview} style={styles.eye} />
      </View>
      <View style={{ padding: 11, gap: 5 }}>
        <View style={styles.kind}>
          <Text variant="caption" numberOfLines={1} style={{ flex: 1 }}>
            {CATEGORY_LABELS[t.category ?? 'personal']}
          </Text>
          <PlanBadge tier={tier} locked={t.isLocked} />
        </View>
        {/* Room for two lines, so long names stay readable and the buttons of a row still line up. */}
        <Text variant="h3" numberOfLines={2} style={{ fontSize: 14, lineHeight: 18, minHeight: 36 }}>
          {t.name}
        </Text>
        <Button
          size="sm"
          full
          style={{ marginTop: 3 }}
          variant={t.isLocked ? 'premium' : selected ? 'secondary' : 'primary'}
          icon={t.isLocked ? Lock : selected ? Check : WandSparkles}
          loading={ws.busyKey === t.key}
          disabled={selected}
          onPress={onUse}
          accessibilityLabel={selected ? `${t.name} is in use` : t.isLocked ? `Unlock ${t.name} with ${tierLabel(tier)}` : `Use ${t.name}`}
        >
          {selected ? 'Selected' : t.isLocked ? 'Unlock' : 'Use'}
        </Button>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: GUTTER, paddingTop: 16, paddingBottom: 28, gap: GAP, width: '100%', maxWidth: 1100, alignSelf: 'center', flexGrow: 1 },
  card: { backgroundColor: colors.white, borderRadius: radius.lg, borderWidth: 1, borderColor: colors.border, overflow: 'hidden', ...shadow.sm },
  kind: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  eye: { position: 'absolute', right: 8, bottom: 8, backgroundColor: 'rgba(255,255,255,0.95)', ...shadow.sm },
})
