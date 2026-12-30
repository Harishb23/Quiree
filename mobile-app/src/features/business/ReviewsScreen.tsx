import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { businessEngagementApi } from '@/api/businessApi'
import { getErrorMessage } from '@/api/client'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { ChipTabs, Stars } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, Loader } from '@/components/ui/Feedback'
import { TextArea } from '@/components/ui/Field'
import { Check, EyeOff, Reply, Star, Trash2 } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useUi } from '@/context/UiContext'
import { useAsync } from '@/hooks/useAsync'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { formatDate, plural } from '@/lib/format'
import { summarize } from '@/lib/insights'
import { colors, radius } from '@/theme'
import type { Review, ReviewStatus } from '@/types/business'

type Tab = 'All' | ReviewStatus
const TONE: Record<ReviewStatus, 'amber' | 'green' | 'gray'> = { Pending: 'amber', Approved: 'green', Hidden: 'gray' }

/** Customer reviews: new ones wait here until someone approves them. */
export function ReviewsScreen() {
  const { business, can, base } = useBusiness()
  const load = () => businessEngagementApi.reviews(business.id)
  const { data, error, reload, setData } = useAsync(load, [business.id])
  useAutoRefresh(load, setData)
  const [tab, setTab] = useState<Tab>('Pending')
  const count = (s: ReviewStatus) => (data ?? []).filter((r) => r.status === s).length
  const shown = (data ?? []).filter((r) => tab === 'All' || r.status === tab)
  return (
    <Screen
      title="Reviews"
      subtitle={business.name}
      back={base}
      onRefresh={reload}
      toolbar={
        <ChipTabs<Tab>
          options={[
            { value: 'Pending', label: 'Pending', count: count('Pending') },
            { value: 'Approved', label: 'Approved', count: count('Approved') },
            { value: 'Hidden', label: 'Hidden', count: count('Hidden') },
            { value: 'All', label: 'All', count: data?.length ?? 0 },
          ]}
          value={tab}
          onChange={setTab}
        />
      }
    >
      <Text variant="small">
        New reviews wait for approval before they appear on your page.
        {can('Manager') ? '' : ' Only the owner or a manager can approve or reply.'}
      </Text>
      {!data ? (
        error ? (
          <ErrorState message={error} onRetry={() => void reload()} />
        ) : (
          <Loader label="Loading reviews…" />
        )
      ) : (
        <>
          <Summary reviews={data} />
          {shown.length === 0 && (
            <EmptyState icon={Star} title={data.length === 0 ? 'No reviews yet' : `No ${tab.toLowerCase()} reviews`} text={data.length === 0 ? 'Customers can leave a rating and a review on your page.' : undefined} />
          )}
          {shown.map((r) => (
            <ReviewCard
              key={r.id}
              review={r}
              onChange={(next) => setData((prev) => (prev ?? []).map((x) => (x.id === next.id ? next : x)))}
              onDeleted={() => setData((prev) => (prev ?? []).filter((x) => x.id !== r.id))}
            />
          ))}
        </>
      )}
    </Screen>
  )
}

function Summary({ reviews }: { reviews: Review[] }) {
  const s = summarize(reviews)
  return (
    <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
      <View style={{ alignItems: 'center', gap: 4 }}>
        <Text variant="display" size={38}>
          {s.count ? s.average.toFixed(1) : '–'}
        </Text>
        <Stars value={s.average} size={15} />
        <Text variant="caption">{plural(s.count, 'approved review')}</Text>
      </View>
      <View style={{ flex: 1, gap: 7 }} accessible accessibilityLabel={`Rating distribution: ${[5, 4, 3, 2, 1].map((n) => `${n} stars ${s.distribution[n - 1]}`).join(', ')}`}>
        {[5, 4, 3, 2, 1].map((star) => {
          const n = s.distribution[star - 1]!
          return (
            <View key={star} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text variant="caption" numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ width: 27 }}>
                {star} ★
              </Text>
              <View style={styles.track}>
                <View style={[styles.fill, { width: `${s.count ? (n / s.count) * 100 : 0}%` }]} />
              </View>
              <Text variant="caption" align="right" numberOfLines={1} maxFontSizeMultiplier={1.1} style={{ width: 10 + 9 * String(s.count).length }}>
                {n}
              </Text>
            </View>
          )
        })}
      </View>
    </Card>
  )
}

function ReviewCard({ review: r, onChange, onDeleted }: { review: Review; onChange: (r: Review) => void; onDeleted: () => void }) {
  const { business, can } = useBusiness()
  const ui = useUi()
  const [busy, setBusy] = useState<string | null>(null)
  const [reply, setReply] = useState<string | null>(null)

  async function update(action: string, status: ReviewStatus, ownerReply: string | null, message: string) {
    setBusy(action)
    try {
      onChange(await businessEngagementApi.updateReview(business.id, r.id, status, ownerReply))
      ui.toast.success(message)
      setReply(null)
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
    } finally {
      setBusy(null)
    }
  }

  async function remove() {
    if (!(await ui.confirm({ title: 'Delete this review?', message: `The review from ${r.customerName} will be permanently removed. To keep it but stop showing it, hide it instead.`, confirmLabel: 'Delete review', danger: true }))) return
    setBusy('delete')
    try {
      await businessEngagementApi.deleteReview(business.id, r.id)
      ui.toast.success('Review deleted.')
      onDeleted()
    } catch (e) {
      ui.toast.error(getErrorMessage(e))
      setBusy(null)
    }
  }

  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 10 }}>
        <View style={{ flex: 1, gap: 4 }}>
          <Text variant="label" size={15.5} weight="semibold">
            {r.customerName}
          </Text>
          <Stars value={r.rating} size={15} />
        </View>
        <View style={{ alignItems: 'flex-end', gap: 5 }}>
          <Badge tone={TONE[r.status]} style={{ alignSelf: 'flex-end' }}>
            {r.status}
          </Badge>
          <Text variant="caption">{formatDate(r.createdAt)}</Text>
        </View>
      </View>
      {r.comment ? <Text>{r.comment}</Text> : null}
      {r.ownerReply && reply === null && (
        <View style={styles.reply}>
          <Text variant="caption" weight="semibold" color={colors.royal}>
            Your reply
          </Text>
          <Text variant="small" color={colors.text}>
            {r.ownerReply}
          </Text>
        </View>
      )}
      {reply !== null && (
        <View style={{ gap: 10 }}>
          <TextArea accessibilityLabel="Reply to this review" autoFocus rows={3} counter maxLength={1000} value={reply} onChangeText={setReply} />
          <View style={{ flexDirection: 'row', gap: 9 }}>
            <Button size="sm" variant="ghost" style={{ flex: 1 }} disabled={!!busy} onPress={() => setReply(null)}>
              Cancel
            </Button>
            <Button size="sm" style={{ flex: 1.4 }} loading={busy === 'reply'} onPress={() => void update('reply', r.status, reply.trim() || null, 'Reply saved.')}>
              Save reply
            </Button>
          </View>
        </View>
      )}
      {can('Manager') && reply === null && (
        <View style={styles.actions}>
          {r.status !== 'Approved' && (
            <Button size="sm" icon={Check} loading={busy === 'approve'} disabled={!!busy} onPress={() => void update('approve', 'Approved', r.ownerReply, 'Review approved. It’s on your page now.')}>
              Approve
            </Button>
          )}
          {r.status !== 'Hidden' && (
            <Button size="sm" variant="secondary" icon={EyeOff} loading={busy === 'hide'} disabled={!!busy} onPress={() => void update('hide', 'Hidden', r.ownerReply, 'Review hidden.')}>
              Hide
            </Button>
          )}
          <Button size="sm" variant="ghost" icon={Reply} disabled={!!busy} onPress={() => setReply(r.ownerReply ?? '')}>
            {r.ownerReply ? 'Edit reply' : 'Reply'}
          </Button>
          <Button size="sm" variant="ghost" icon={Trash2} disabled={!!busy} onPress={() => void remove()}>
            Delete
          </Button>
        </View>
      )}
    </Card>
  )
}

const styles = StyleSheet.create({
  track: { flex: 1, height: 8, borderRadius: 4, backgroundColor: colors.soft, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4, backgroundColor: colors.gold },
  reply: { gap: 3, padding: 12, borderRadius: radius.md, backgroundColor: colors.mist, borderLeftWidth: 3, borderLeftColor: colors.lavenderStrong },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
})
