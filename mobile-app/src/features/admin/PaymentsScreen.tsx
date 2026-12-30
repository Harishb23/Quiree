import { useState } from 'react'
import { View } from 'react-native'
import { adminApi } from '@/api/endpoints'
import { Card } from '@/components/ui/Card'
import { ChipTabs, Pagination } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { SearchField } from '@/components/ui/Field'
import { Receipt } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { PAYMENT_LABEL, PAYMENT_TONE } from '@/features/subscription/PaymentHistory'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useDebounced } from '@/hooks/useDebounced'
import { formatDate, formatMoney, plural } from '@/lib/format'
import { colors, fonts } from '@/theme'
import type { PaymentStatus } from '@/types/api'

const PAGE_SIZE = 20
type Tab = 'all' | PaymentStatus

export function AdminPaymentsScreen() {
  const [status, setStatus] = useState<Tab>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const query = useDebounced(search.trim(), 350)
  const list = useAsync(() => adminApi.payments({ status: status === 'all' ? undefined : status, search: query || undefined, page, pageSize: PAGE_SIZE }), [status, query, page])
  useReloadOnFocus(list.reload)
  return (
    <Screen
      inTabs
      title="Payments"
      subtitle={list.data ? plural(list.data.total, 'payment') : undefined}
      onRefresh={list.reload}
      toolbar={
        <ChipTabs<Tab>
          options={[{ value: 'all', label: 'All' }, ...(['Captured', 'Failed', 'Created'] as const).map((s) => ({ value: s, label: PAYMENT_LABEL[s] }))]}
          value={status}
          onChange={(v) => {
            setStatus(v)
            setPage(1)
          }}
        />
      }
    >
      <SearchField
        value={search}
        placeholder="Email, order or payment id"
        onChangeText={(v) => {
          setSearch(v)
          setPage(1)
        }}
      />
      {!list.data ? (
        list.error ? (
          <ErrorState message={list.error} onRetry={() => void list.reload()} />
        ) : (
          <SkeletonList rows={4} height={120} />
        )
      ) : list.data.items.length === 0 ? (
        <EmptyState icon={Receipt} title="No payments" text="Nothing matches this filter." />
      ) : (
        <>
          <View style={{ gap: 11, opacity: list.loading ? 0.6 : 1 }}>
            {list.data.items.map((p) => (
              <Card key={p.id} style={{ gap: 6 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text variant="h3" style={{ flex: 1 }}>
                    {formatMoney(p.amountInPaise, p.currency)}
                  </Text>
                  <Badge tone={PAYMENT_TONE[p.status]}>{PAYMENT_LABEL[p.status]}</Badge>
                </View>
                <Text variant="label" numberOfLines={1}>
                  {p.userEmail}
                </Text>
                <Text variant="caption">
                  {p.planName} · {p.purpose} · {formatDate(p.paidAt ?? p.createdAt)}
                </Text>
                {p.failureReason ? (
                  <Text variant="caption" color={colors.danger}>
                    {p.failureReason}
                  </Text>
                ) : null}
                <Text variant="caption" size={11} selectable style={{ fontFamily: fonts.mono }}>
                  {[p.receiptNumber, p.razorpayPaymentId ?? p.razorpayOrderId].filter(Boolean).join('\n')}
                </Text>
              </Card>
            ))}
          </View>
          <Pagination page={page} pageSize={PAGE_SIZE} total={list.data.total} onPage={setPage} />
        </>
      )}
    </Screen>
  )
}
