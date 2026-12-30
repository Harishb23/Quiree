import { useDeferredValue, useMemo, useState } from 'react'
import { router, useLocalSearchParams } from 'expo-router'
import { getErrorMessage } from '@/api/client'
import { modesApi } from '@/api/endpoints'
import { Button } from '@/components/ui/Button'
import { Alert, ErrorState, Loader } from '@/components/ui/Feedback'
import { Check } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { useUi } from '@/context/UiContext'
import { useProfileStage } from '@/features/maker/useProfileStage'
import { useStageToggle } from '@/features/maker/useStageToggle'
import { useAsync } from '@/hooks/useAsync'
import { useSubscription } from '@/hooks/useSubscription'
import { useUnsavedGuard } from '@/hooks/useUnsavedGuard'
import { DEFAULT_TEMPLATE_KEY, isFullPageDesign } from '@/profile/registry'
import type { ModeAppearance, ModeDetail, PublicMode, PublicProfile, TemplateInfo } from '@/types/api'
import { isWebDesign } from '@/web/drawnInApp'
import { AppearanceEditor, videoProblem } from './AppearanceEditor'
import { DesignPreview } from './DesignPreview'
import { UpgradeSheet } from './UpgradeSheet'
import type { PreviewSource } from './useTemplateWorkspace'

/** The preview shows the one design this page is about. */
const NONE: TemplateInfo[] = []

/** Customise how one profile mode looks. `template` previews the settings on a design that isn't applied yet. */
export function AppearanceScreen() {
  const { modeId = '', template } = useLocalSearchParams<{ modeId: string; template?: string }>()
  const { data, error, reload } = useAsync(async () => {
    const [mode, profile] = await Promise.all([modesApi.get(modeId), modesApi.preview(modeId)])
    return { mode, profile }
  }, [modeId])
  const shown = data?.profile.modes[0]
  if (!data || !shown)
    return (
      <Screen title="Colours & fonts" back="/personal/modes">
        {error ? <ErrorState message={error} onRetry={() => void reload()} /> : <Loader label="Loading design…" />}
      </Screen>
    )
  return <Editor mode={data.mode} profile={data.profile} shown={shown} templateKey={template ?? data.mode.templateKey ?? shown.templateKey ?? DEFAULT_TEMPLATE_KEY} />
}

function Editor({ mode, profile, shown, templateKey }: { mode: ModeDetail; profile: PublicProfile; /** The card as visitors get it. */ shown: PublicMode; templateKey: string }) {
  const ui = useUi()
  const toggle = useStageToggle()
  const { entitlements } = useSubscription()
  const [appearance, setAppearance] = useState<ModeAppearance>(mode.appearance ?? {})
  const [saved, setSaved] = useState(() => JSON.stringify(mode.appearance ?? {}))
  const [saving, setSaving] = useState(false)
  const [live, setLive] = useState(false)
  const [upgrade, setUpgrade] = useState({ open: false, name: '' })
  const dirty = JSON.stringify(appearance) !== saved
  useUnsavedGuard(dirty, { save })

  const drawn = useDeferredValue(appearance)
  const source = useMemo<PreviewSource>(() => ({ fullName: profile.fullName, photoUrl: profile.photoUrl, permanentUrl: profile.permanentUrl, mode: { ...shown, appearance: drawn } }), [shown, profile, drawn])
  const stage = useProfileStage({ designs: NONE, value: templateKey, source, size: 'normal', onOpen: () => setLive(true) })

  async function save(): Promise<boolean> {
    const problem = videoProblem(appearance)
    if (problem) {
      ui.toast.error(problem)
      return false
    }
    setSaving(true)
    try {
      const next = (await modesApi.updateAppearance(mode.id, appearance)).appearance ?? {}
      setAppearance(next)
      setSaved(JSON.stringify(next))
      ui.toast.success('Design saved. Visitors see it right away.')
      return true
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
      return false
    } finally {
      setSaving(false)
    }
  }

  return (
    <Screen
      title="Colours & fonts"
      subtitle={mode.modeName}
      back="/personal/modes"
      actions={toggle.button}
      stage={toggle.shown ? stage : undefined}
      footer={
        <Button icon={Check} style={{ flex: 1 }} loading={saving} disabled={!dirty} onPress={() => void save()}>
          Save design
        </Button>
      }
    >
      {!isFullPageDesign(templateKey) && !isWebDesign(templateKey) && (
        <Alert
          tone="info"
          action={
            <Button size="sm" variant="outline" style={{ alignSelf: 'flex-start' }} onPress={() => router.navigate(`/personal/templates?target=${mode.id}` as never)}>
              See designs
            </Button>
          }
        >
          This card’s design has a fixed look, so these settings don’t show on it. Designs such as Minimal Personal or Professional Profile use them.
        </Alert>
      )}
      <AppearanceEditor modeId={mode.id} value={appearance} onChange={setAppearance} entitlements={entitlements} onUpgrade={(name) => setUpgrade({ open: true, name })} />
      <DesignPreview template={live ? { key: templateKey, audience: 'Personal' } : null} source={source} onClose={() => setLive(false)} />
      <UpgradeSheet open={upgrade.open} onClose={() => setUpgrade((u) => ({ ...u, open: false }))} name={upgrade.name} />
    </Screen>
  )
}
