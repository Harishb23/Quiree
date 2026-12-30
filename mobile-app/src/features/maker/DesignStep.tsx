import { View } from 'react-native'
import { FadeIn } from 'react-native-reanimated'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { Crown } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Text } from '@/components/ui/Text'
import { PlanBadge } from '@/features/templates/PlanBadge'
import type { PreviewSource } from '@/features/templates/useTemplateWorkspace'
import { templateTier, tierLabel } from '@/lib/entitlements'
import type { TemplateInfo } from '@/types/api'
import { DesignStrip } from './DesignStrip'

/** Which design a card gets: a row of small pictures, and a few words about the chosen one. */
export function DesignStep({ designs, value, onChange, source, onUpgrade }: { designs: TemplateInfo[]; /** Key of the chosen design. */ value: string; onChange: (design: TemplateInfo) => void; source: PreviewSource; onUpgrade: () => void }) {
  const design = designs.find((d) => d.key === value)
  return (
    <>
      <View style={{ gap: 3 }}>
        <Text variant="h2">Which one looks like you?</Text>
        <Text variant="small">Tap a picture, or swipe the phone above.</Text>
      </View>
      <DesignStrip designs={designs} value={value} onChange={onChange} source={source} />
      {design && (
        <MotionView key={design.key} entering={FadeIn.duration(220)}>
          <Card tone={design.isLocked ? 'gold' : 'plain'} style={{ gap: 8 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text variant="h3" size={17} style={{ flex: 1 }}>
                {design.name}
              </Text>
              <PlanBadge tier={templateTier(design)} locked={design.isLocked} />
            </View>
            <Text variant="small">{design.description}</Text>
            {design.isLocked && (
              <>
                <Text variant="small">You can try it here. To use it, you need the {tierLabel(templateTier(design))} plan.</Text>
                <Button size="sm" variant="premium" icon={Crown} style={{ alignSelf: 'flex-start' }} onPress={onUpgrade}>
                  See plans
                </Button>
              </>
            )}
          </Card>
        </MotionView>
      )}
      <Text variant="caption" align="center">
        You can change it whenever you like. Your QR code stays the same.
      </Text>
    </>
  )
}
