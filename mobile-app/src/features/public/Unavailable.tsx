import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button, IconButton } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/Card'
import { Loader } from '@/components/ui/Feedback'
import { ArrowLeft, type LucideIcon } from '@/components/ui/icons'
import { goBack } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { colors, GUTTER } from '@/theme'

/** Whole-page message on public pages: not found, switched off, failed to load. */
export function PublicMessage({ icon, title, text, action }: { icon: LucideIcon; title: string; text: string; action?: ReactNode }) {
  return (
    <PublicFrame>
      <IconTile icon={icon} size={72} />
      <Text variant="h1" align="center">
        {title}
      </Text>
      <Text variant="small" align="center" style={{ maxWidth: 320 }}>
        {text}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 10, marginTop: 6 }}>
        {action}
        <Button variant="secondary" onPress={() => goBack('/')}>
          Go back
        </Button>
      </View>
    </PublicFrame>
  )
}

export const PublicLoading = ({ label }: { label: string }) => (
  <PublicFrame>
    <Loader label={label} />
  </PublicFrame>
)

function PublicFrame({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets()
  return (
    <View style={styles.page}>
      {children}
      <IconButton icon={ArrowLeft} label="Back" tone="outline" onPress={() => goBack('/')} style={{ position: 'absolute', left: GUTTER, top: insets.top + 8 }} />
    </View>
  )
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, padding: 28, backgroundColor: colors.white, backgroundImage: `linear-gradient(180deg, ${colors.soft} 0%, ${colors.white} 60%)` },
})
