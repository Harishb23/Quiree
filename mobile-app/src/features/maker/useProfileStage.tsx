import { memo, useMemo } from 'react'
import type { PinnedStage } from '@/components/ui/FormScroll'
import { shorten } from '@/features/templates/DesignThumb'
import type { PreviewSource } from '@/features/templates/useTemplateWorkspace'
import { templateTier } from '@/lib/entitlements'
import { barThemeFor, ProfileDesign } from '@/profile/registry'
import type { TemplateInfo } from '@/types/api'
import { isWebDesign } from '@/web/drawnInApp'
import { profileRequest } from '@/web/requests'
import { DesignCover, WebStill } from '@/web/WebStill'
import { LiveStage, useStageHeight, type StageSize } from './LiveStage'
import { StageTag } from './StageTag'

/** The live preview of a personal card, for the `stage` of a Screen. Swiping it chooses another design. */
export function useProfileStage({ designs, value, onChange, source, size, onOpen, onTag, hint }: {
  designs: TemplateInfo[]
  /** Key of the design in use. */
  value: string
  /** Leave out where the design itself isn't up for choice. */
  onChange?: (design: TemplateInfo) => void
  source: PreviewSource
  size: StageSize
  onOpen: () => void
  /** Tapping the design's name. */
  onTag?: () => void
  hint?: boolean
}): PinnedStage {
  const height = useStageHeight(size)
  const primary = source.mode.appearance?.primaryColor
  const pages = useMemo(() => {
    const all = designs.map((t) => ({ key: t.key, name: t.name, bar: barThemeFor(t.key, primary) }))
    // A design that was taken out of the gallery stays on the cards that use it.
    return all.some((p) => p.key === value) ? all : [{ key: value, name: 'Current design', bar: barThemeFor(value, primary) }, ...all]
  }, [designs, value, primary])
  const design = designs.find((t) => t.key === value)
  return {
    height,
    node: (
      <LiveStage
        pages={pages}
        value={value}
        onChange={
          onChange &&
          ((key) => {
            const next = designs.find((t) => t.key === key)
            if (next) onChange(next)
          })
        }
        render={(key, complete) => <Still design={key} source={source} complete={complete} />}
        height={height}
        onOpen={onOpen}
        hint={hint}
        tag={size === 'normal' && design && onTag ? <StageTag name={design.name} premium={templateTier(design) !== 'Free'} onPress={onTag} /> : undefined}
      />
    ),
  }
}

const Still = memo(function Still({ design, source, complete }: { design: string; source: PreviewSource; complete: boolean }) {
  const mode = useMemo(() => (complete ? source.mode : shorten(source.mode)), [complete, source.mode])
  const web = isWebDesign(design)
  const request = useMemo(
    () => (web && complete ? profileRequest({ ...source, slug: 'preview', allowViewerModeSelection: false, defaultModeId: source.mode.id, modes: [{ ...source.mode, templateKey: design }] }, { preview: true, quiet: true }) : null),
    [web, complete, source, design],
  )
  if (web) {
    const cover = <DesignCover design={design} name={source.fullName} line={source.mode.designation} photoUrl={source.photoUrl} color={source.mode.appearance?.primaryColor} />
    return request ? <WebStill request={request} cover={cover} /> : cover
  }
  return <ProfileDesign fullName={source.fullName} photoUrl={source.photoUrl} permanentUrl={source.permanentUrl} mode={mode} templateKey={design} still />
})
