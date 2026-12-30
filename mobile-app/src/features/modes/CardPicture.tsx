import { useMemo } from 'react'
import { View } from 'react-native'
import { modesApi } from '@/api/endpoints'
import { IconTile } from '@/components/ui/Card'
import { DesignThumb } from '@/features/templates/DesignThumb'
import { sourceOf } from '@/features/templates/useTemplateWorkspace'
import { useAsync } from '@/hooks/useAsync'
import { modeTypes } from '@/lib/modeTypes'
import { DEFAULT_TEMPLATE_KEY } from '@/profile/registry'
import { colors } from '@/theme'
import type { ModeSummary } from '@/types/api'

/**
 * A card the way others see it, as a small picture. It is kept on the phone and drawn anew once the card or the
 * profile behind it has changed (`stamp` is the date of the latter).
 */
export function CardPicture({ card, stamp, width, height, delay }: { card: ModeSummary; stamp?: string; width: number; height: number; delay?: number }) {
  const { data } = useAsync(() => modesApi.preview(card.id).then(sourceOf), [card.id, card.updatedAt, card.templateKey, stamp], `picture-${card.id}`)
  const key = card.templateKey ?? DEFAULT_TEMPLATE_KEY
  const design = useMemo(() => ({ key, audience: 'Personal' as const }), [key])
  if (data) return <DesignThumb template={design} source={data} business={null} own width={width} height={height} delay={delay} />
  return (
    <View style={{ width, height, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mist }}>
      <IconTile icon={modeTypes[card.modeType].icon} size={44} />
    </View>
  )
}
