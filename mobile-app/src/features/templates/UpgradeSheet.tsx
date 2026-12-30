import { View } from 'react-native'
import { router } from 'expo-router'
import { Button } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/Card'
import { Crown, Sparkles } from '@/components/ui/icons'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useAuth } from '@/context/AuthContext'
import { accountBase } from '@/lib/accounts'
import { colors } from '@/theme'
import type { PlanTier } from '@/types/api'

/** Shown whenever someone reaches for something their plan doesn't include. */
export function UpgradeSheet({ open, onClose, tier = 'Pro', name }: { open: boolean; onClose: () => void; tier?: PlanTier; /** The template or feature they tapped. */ name?: string }) {
  const { user } = useAuth()
  const business = tier === 'Business'
  return (
    <Sheet
      open={open}
      onClose={onClose}
      footer={
        <>
          <Button variant="ghost" onPress={onClose}>
            Maybe later
          </Button>
          <Button
            variant="premium"
            icon={Crown}
            style={{ flex: 1 }}
            onPress={() => {
              onClose()
              router.push(`${accountBase(user?.accountType)}/subscription?plan=${business ? 'business' : 'pro'}` as never)
            }}
          >
            View plans
          </Button>
        </>
      }
    >
      <View style={{ alignItems: 'center', gap: 10, paddingBottom: 8 }}>
        <IconTile icon={Sparkles} size={64} gold />
        <Text variant="h1" align="center">
          Unlock Your Premium Digital Identity
        </Text>
        <Text variant="small" align="center">
          A bigger plan opens the premium designs and more ways to make them yours.
        </Text>
        {name ? (
          <Text variant="small" align="center">
            <Text variant="small" weight="semibold" color={colors.text}>
              {name}
            </Text>{' '}
            is included in the {business ? 'Business plan' : 'Pro plan and above'}.
          </Text>
        ) : null}
      </View>
    </Sheet>
  )
}
