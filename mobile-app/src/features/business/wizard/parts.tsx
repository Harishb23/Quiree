import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { CardHeader, Card } from '@/components/ui/Card'
import { Text } from '@/components/ui/Text'
import type { FormErrors } from '@/lib/forms/businessForm'
import { colors, radius } from '@/theme'
import type { BusinessDetail, BusinessUpsertRequest } from '@/types/business'

export interface StepProps {
  form: BusinessUpsertRequest
  set: (patch: Partial<BusinessUpsertRequest>) => void
  errors: FormErrors
  /** Null while the profile is being created. */
  business: BusinessDetail | null
}

/** One titled group of fields. */
export const Section = ({ title, subtitle, action, children }: { title: string; subtitle?: string; action?: ReactNode; children: ReactNode }) => (
  <Card style={{ gap: 14 }}>
    <CardHeader title={title} subtitle={subtitle} action={action} />
    {children}
  </Card>
)

export const Problem = ({ children }: { children?: string }) =>
  children ? (
    <Text variant="caption" color={colors.danger} accessibilityLiveRegion="polite">
      {children}
    </Text>
  ) : null

/** Dashed box for "nothing here yet". */
export const Nothing = ({ children }: { children: string }) => (
  <View style={styles.nothing}>
    <Text variant="small" align="center">
      {children}
    </Text>
  </View>
)

const styles = StyleSheet.create({
  nothing: { padding: 18, borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderStrong, backgroundColor: colors.mist },
})
