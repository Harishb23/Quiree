import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { templatesApi } from '@/api/endpoints'
import { RedirectTo } from '@/components/RedirectTo'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Alert, Badge, ErrorState, Loader } from '@/components/ui/Feedback'
import { SelectField } from '@/components/ui/Field'
import { Check, Crown, Eye, Lock, Palette, QrCode, WandSparkles } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAsync } from '@/hooks/useAsync'
import { templateTier, tierLabel } from '@/lib/entitlements'
import { colors, radius, shadow } from '@/theme'
import { DesignPreview } from './DesignPreview'
import { DesignThumb } from './DesignThumb'
import { CATEGORY_LABELS } from './filters'
import { PlanBadge } from './PlanBadge'
import { UpgradeSheet } from './UpgradeSheet'
import { useTemplateWorkspace } from './useTemplateWorkspace'

/** One design: preview, what's included, which plan it needs, and using or customising it. */
export function TemplateDetailsScreen({ base }: { base: string }) {
  const { key = '' } = useLocalSearchParams<{ key: string }>()
  const { data: t, error, reload } = useAsync(() => templatesApi.get(key), [key])
  const ws = useTemplateWorkspace()
  const [live, setLive] = useState(false)
  const [upgrade, setUpgrade] = useState(false)
  const back = ws.isBusiness ? '/manage/templates' : '/personal/templates'

  if (error || !t)
    return (
      <Screen title="Design" back={back}>
        {error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading design…" />}
      </Screen>
    )

  const tier = templateTier(t)
  const forBusiness = t.audience === 'Business'
  const forMe = forBusiness === ws.isBusiness
  // An old link to a design of the other kind of account.
  if (!forMe) return <RedirectTo href={back} />
  const inUse = forMe && t.key === ws.selectedKey
  const canCustomize = forMe && !forBusiness && !!ws.targetId
  const source = ws.sourceFor(t)
  const business = forBusiness ? ws.businessFor(t.key) : null
  const customize = () => router.push({ pathname: `${base}/appearance/${ws.targetId}`, params: { template: t.key } } as never)

  async function use() {
    if (!t) return
    const result = await ws.use(t)
    if (result === 'locked') setUpgrade(true)
    if (result === 'no-target') router.push((ws.isBusiness ? '/manage/new' : `/personal/mode/new?design=${t.key}`) as never)
  }

  return (
    <Screen
      title={t.name}
      subtitle={CATEGORY_LABELS[t.category ?? 'personal']}
      back={back}
      footer={
        forMe && (
          <>
            {canCustomize && (
              <Button variant={inUse ? 'primary' : 'outline'} icon={Palette} style={{ flex: 1 }} onPress={customize}>
                Customize
              </Button>
            )}
            <Button
              variant={t.isLocked ? 'premium' : inUse ? 'secondary' : 'primary'}
              icon={t.isLocked ? Lock : inUse ? Check : WandSparkles}
              style={{ flex: 1.4 }}
              disabled={inUse}
              loading={ws.busyKey === t.key}
              onPress={() => void use()}
            >
              {inUse ? 'In use' : t.isLocked ? `Unlock with ${tierLabel(tier)}` : 'Use this design'}
            </Button>
          </>
        )
      }
    >
      <View style={styles.stage}>
        <Press onPress={() => setLive(true)} accessibilityLabel={`Open a full preview of ${t.name}`} style={styles.phone}>
          <DesignThumb template={t} source={source} business={business} width={214} height={392} />
        </Press>
        <Button size="sm" variant="light" icon={Eye} onPress={() => setLive(true)}>
          Live preview
        </Button>
      </View>

      <View style={{ gap: 8 }}>
        <View style={{ flexDirection: 'row', gap: 6 }}>
          <PlanBadge tier={tier} locked={t.isLocked} />
          <Badge tone="gray">{CATEGORY_LABELS[t.category ?? 'personal']}</Badge>
        </View>
        <Text variant="h1">{t.name}</Text>
        <Text color={colors.textMuted}>{t.description}</Text>
      </View>

      {!forMe && <Alert tone="info">{forBusiness ? 'Available for business accounts.' : 'Available for personal accounts.'}</Alert>}

      {forMe && (ws.targets?.length ?? 0) > 1 && <SelectField label={ws.isBusiness ? 'For which shop?' : 'For which card?'} value={ws.targetId} onChange={ws.setTargetId} options={ws.targets!} />}

      {t.features && t.features.length > 0 && (
        <Card style={{ gap: 10 }}>
          <Text variant="h2">What’s included</Text>
          {t.features.map((f) => (
            <View key={f} style={{ flexDirection: 'row', gap: 9 }}>
              <Check size={18} color={colors.success} strokeWidth={2.6} style={{ marginTop: 2 }} />
              <Text style={{ flex: 1 }}>{f}</Text>
            </View>
          ))}
        </Card>
      )}

      <Card tone={tier === 'Free' ? 'mist' : 'gold'} style={{ gap: 10 }}>
        <View style={{ flexDirection: 'row', gap: 9 }}>
          {tier !== 'Free' && <Crown size={18} color={colors.goldDark} style={{ marginTop: 1 }} />}
          <Text variant="small" color={colors.text} style={{ flex: 1 }}>
            {tier === 'Free' ? (
              <>
                <Text variant="small" weight="bold" color={colors.text}>
                  Free on every plan.
                </Text>{' '}
                Includes contact saving, vCard download and your permanent QR code.
              </>
            ) : (
              <>
                Requires the{' '}
                <Text variant="small" weight="bold" color={colors.text}>
                  {tierLabel(tier)}
                </Text>{' '}
                plan{tier === 'Pro' ? ' (or Business)' : ''}. {t.isLocked ? 'You can preview it now and upgrade any time.' : 'Your plan includes it.'}
              </>
            )}
          </Text>
        </View>
        <View style={{ flexDirection: 'row', gap: 9 }}>
          <QrCode size={18} color={colors.textMuted} style={{ marginTop: 1 }} />
          <Text variant="small" style={{ flex: 1 }}>
            Changing designs never changes your QR code or profile link.
          </Text>
        </View>
      </Card>

      <DesignPreview template={live ? t : null} source={source} business={business} onClose={() => setLive(false)} />
      <UpgradeSheet open={upgrade} onClose={() => setUpgrade(false)} tier={tier} name={t.name} />
    </Screen>
  )
}

const styles = StyleSheet.create({
  stage: { alignItems: 'center', gap: 16, paddingVertical: 24, borderRadius: radius.xl, backgroundColor: colors.lavender, backgroundImage: `radial-gradient(circle at 20% 10%, ${colors.white} 0%, rgba(255,255,255,0) 55%), linear-gradient(160deg, ${colors.lavender}, #ddcbf3)` },
  phone: { borderRadius: 32, borderWidth: 7, borderColor: '#241533', overflow: 'hidden', backgroundColor: '#241533', ...shadow.lg },
})
