import { View } from 'react-native'
import { adminApi } from '@/api/endpoints'
import { Card } from '@/components/ui/Card'
import { EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { ShieldCheck } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAsync } from '@/hooks/useAsync'
import { formatDateTime } from '@/lib/format'
import { colors, fonts, radius } from '@/theme'

/** Everything admins changed, newest first. */
export function AdminAuditScreen() {
  const { data, error, reload } = useAsync(() => adminApi.audit())
  return (
    <Screen title="Audit log" subtitle="Everything admins changed" back="/admin" onRefresh={reload}>
      {!data ? (
        error ? (
          <ErrorState message={error} onRetry={() => void reload()} />
        ) : (
          <SkeletonList rows={5} height={90} />
        )
      ) : data.length === 0 ? (
        <EmptyState icon={ShieldCheck} title="No admin actions yet" />
      ) : (
        data.map((a) => (
          <Card key={a.id} style={{ gap: 4 }}>
            <Text variant="label" size={15} weight="semibold">
              {a.action}
            </Text>
            <Text variant="caption">{formatDateTime(a.createdAt)}</Text>
            <Text variant="small" selectable>
              {a.entityType} {a.entityId}
            </Text>
            {a.details ? (
              <View style={{ marginTop: 4, padding: 10, borderRadius: radius.sm, backgroundColor: colors.soft }}>
                <Text variant="caption" size={11.5} selectable color={colors.text} style={{ fontFamily: fonts.mono }}>
                  {a.details}
                </Text>
              </View>
            ) : null}
          </Card>
        ))
      )}
    </Screen>
  )
}
