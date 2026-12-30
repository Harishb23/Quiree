import { useState } from 'react'
import { View } from 'react-native'
import { adminApi } from '@/api/endpoints'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ChipTabs, Pagination } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, SkeletonList, type BadgeTone } from '@/components/ui/Feedback'
import { SearchField, TextArea } from '@/components/ui/Field'
import { CreditCard, Power, RotateCcw } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { useUi } from '@/context/UiContext'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useDebounced } from '@/hooks/useDebounced'
import { useSheetItem } from '@/hooks/useSheetItem'
import { formatDate, plural } from '@/lib/format'
import type { AdminSubscription } from '@/types/admin'
import type { SubscriptionStatus } from '@/types/api'

const PAGE_SIZE = 20
const TONE: Record<SubscriptionStatus, BadgeTone> = { Active: 'green', Pending: 'amber', Expired: 'gray', Cancelled: 'violet', PaymentFailed: 'red', Suspended: 'red' }

type SubView = 'all' | 'Active' | 'expiring' | 'renewals' | 'cancellations' | 'Expired' | 'Suspended'
const VIEWS: { value: SubView; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'Active', label: 'Active' },
  { value: 'expiring', label: 'Expiring in 7 days' },
  { value: 'renewals', label: 'Renewals' },
  { value: 'cancellations', label: 'Cancellations' },
  { value: 'Expired', label: 'Expired' },
  { value: 'Suspended', label: 'Suspended' },
]
const isStatus = (v: SubView) => v === 'Active' || v === 'Expired' || v === 'Suspended'

export function AdminSubscriptionsScreen() {
  const [view, setView] = useState<SubView>('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const query = useDebounced(search.trim(), 350)
  const list = useAsync(() => adminApi.subscriptions({ status: isStatus(view) ? view : undefined, view: !isStatus(view) && view !== 'all' ? view : undefined, search: query || undefined, page, pageSize: PAGE_SIZE }), [view, query, page])
  useReloadOnFocus(list.reload)
  const sheet = useSheetItem<AdminSubscription>()
  return (
    <Screen
      inTabs
      title="Subscriptions"
      subtitle={list.data ? plural(list.data.total, 'subscription') : undefined}
      onRefresh={list.reload}
      toolbar={
        <ChipTabs
          options={VIEWS}
          value={view}
          onChange={(v) => {
            setView(v)
            setPage(1)
          }}
        />
      }
    >
      <SearchField
        value={search}
        placeholder="Search by email"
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
        <EmptyState icon={CreditCard} title="Nothing here" text="No subscriptions match this view." />
      ) : (
        <>
          <View style={{ gap: 11, opacity: list.loading ? 0.6 : 1 }}>
            {list.data.items.map((s) => (
              <Card key={s.id} style={{ gap: 7 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                  <Text variant="label" weight="semibold" numberOfLines={1} style={{ flex: 1 }}>
                    {s.userEmail}
                  </Text>
                  <Badge tone={TONE[s.status]}>{s.status === 'PaymentFailed' ? 'Payment failed' : s.status}</Badge>
                </View>
                <Text variant="small">{s.planName}</Text>
                <Text variant="caption">
                  {formatDate(s.startsAt) || '–'} to {formatDate(s.expiresAt) || '–'}
                </Text>
                {s.suspendedReason ? (
                  <Text variant="caption">Suspended: {s.suspendedReason}</Text>
                ) : s.cancelledAt ? (
                  <Text variant="caption">
                    Cancelled {formatDate(s.cancelledAt)}
                    {s.cancelReason ? ` · ${s.cancelReason}` : ''}
                  </Text>
                ) : null}
                {(s.status === 'Active' || s.status === 'Suspended') && (
                  <Button size="sm" variant="secondary" icon={s.status === 'Active' ? Power : RotateCcw} style={{ alignSelf: 'flex-start', marginTop: 3 }} onPress={() => sheet.show(s)}>
                    {s.status === 'Active' ? 'Suspend' : 'Reactivate'}
                  </Button>
                )}
              </Card>
            ))}
          </View>
          <Pagination page={page} pageSize={PAGE_SIZE} total={list.data.total} onPage={setPage} />
        </>
      )}
      {sheet.item && (
        <ReasonSheet
          key={sheet.key}
          open={sheet.open}
          subscription={sheet.item}
          onClose={sheet.hide}
          onDone={(updated) => {
            list.setData((d) => (d ? { ...d, items: d.items.map((s) => (s.id === updated.id ? updated : s)) } : d!))
            sheet.hide()
          }}
        />
      )}
    </Screen>
  )
}

/** Suspending and reactivating both need a reason, which goes into the audit log. */
function ReasonSheet({ open, subscription: s, onClose, onDone }: { open: boolean; subscription: AdminSubscription; onClose: () => void; onDone: (s: AdminSubscription) => void }) {
  const ui = useUi()
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const suspend = s.status === 'Active'

  async function confirm() {
    setBusy(true)
    try {
      const updated = suspend ? await adminApi.suspend(s.id, reason.trim()) : await adminApi.reactivate(s.id, reason.trim())
      ui.toast.success(suspend ? 'Subscription suspended (logged).' : 'Subscription reactivated (logged).')
      onDone(updated)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
      setBusy(false)
    }
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      dismissable={!busy}
      title={suspend ? 'Suspend subscription' : 'Reactivate subscription'}
      subtitle={`${s.userEmail} · ${s.planName}. This action is recorded in the audit log.`}
      footer={
        <>
          <Button variant="outline" style={{ flex: 1 }} disabled={busy} onPress={onClose}>
            Cancel
          </Button>
          <Button variant={suspend ? 'danger' : 'primary'} style={{ flex: 1.2 }} loading={busy} disabled={reason.trim().length < 3} onPress={() => void confirm()}>
            {suspend ? 'Suspend' : 'Reactivate'}
          </Button>
        </>
      }
    >
      <TextArea label="Reason" required rows={3} maxLength={500} value={reason} onChangeText={setReason} />
    </Sheet>
  )
}
