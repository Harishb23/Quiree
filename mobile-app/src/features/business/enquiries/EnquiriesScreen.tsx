import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import { router } from 'expo-router'
import { businessEngagementApi } from '@/api/businessApi'
import { ChipTabs, Pagination } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { SearchField } from '@/components/ui/Field'
import { Inbox } from '@/components/ui/icons'
import { Card } from '@/components/ui/Card'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useBusiness } from '@/context/BusinessContext'
import { useAsync } from '@/hooks/useAsync'
import { useAutoRefresh } from '@/hooks/useAutoRefresh'
import { useDebounced } from '@/hooks/useDebounced'
import { ENQUIRY_STATUSES, enquiryStatus } from '@/lib/business'
import { relativeTime } from '@/lib/insights'
import { colors } from '@/theme'
import type { EnquiryStatus, EnquirySummary } from '@/types/business'
import { RequireRole } from '../BusinessGate'

type Tab = 'All' | EnquiryStatus
const PAGE_SIZE = 20

export function EnquiriesScreen() {
  return (
    <RequireRole minimum="Manager" title="Enquiries" inTabs>
      <Enquiries />
    </RequireRole>
  )
}

function Enquiries() {
  const { business, base } = useBusiness()
  const [tab, setTab] = useState<Tab>('All')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const query = useDebounced(search.trim(), 350)
  const load = () => businessEngagementApi.enquiries(business.id, { status: tab === 'All' ? undefined : tab, search: query || undefined, page, pageSize: PAGE_SIZE })
  const list = useAsync(load, [business.id, tab, query, page])
  // New enquiries appear on their own, with the current tab, search and page.
  useAutoRefresh(load, list.setData)
  const narrowed = !!query || tab !== 'All'
  return (
    <Screen
      inTabs
      title="Enquiries"
      subtitle="Messages customers sent from your page"
      onRefresh={list.reload}
      toolbar={
        <ChipTabs<Tab>
          options={[{ value: 'All', label: 'All' }, ...ENQUIRY_STATUSES.map((s) => ({ value: s.value, label: s.label }))]}
          value={tab}
          onChange={(v) => {
            setTab(v)
            setPage(1)
          }}
        />
      }
    >
      <SearchField
        value={search}
        placeholder="Search name, subject, phone…"
        onChangeText={(v) => {
          setSearch(v)
          setPage(1)
        }}
      />
      {!list.data ? (
        list.error ? (
          <ErrorState message={list.error} onRetry={() => void list.reload()} />
        ) : (
          <SkeletonList rows={4} height={104} />
        )
      ) : list.data.items.length === 0 ? (
        <EmptyState
          icon={Inbox}
          title={narrowed ? 'No matching enquiries' : 'No enquiries yet'}
          text={narrowed ? 'Try a different status or search term.' : 'When a customer sends a message from your page, it appears here and you get an email.'}
        />
      ) : (
        <>
          <View style={{ gap: 11, opacity: list.loading ? 0.6 : 1 }}>
            {list.data.items.map((e) => (
              <Row key={e.id} enquiry={e} onOpen={() => router.push(`${base}/enquiry/${e.id}` as never)} />
            ))}
          </View>
          <Pagination page={page} pageSize={PAGE_SIZE} total={list.data.total} onPage={setPage} />
        </>
      )}
    </Screen>
  )
}

function Row({ enquiry: e, onOpen }: { enquiry: EnquirySummary; onOpen: () => void }) {
  const status = enquiryStatus(e.status)
  return (
    <Card onPress={onOpen} accessibilityLabel={`${status.label} enquiry from ${e.customerName}: ${e.subject}`} style={[{ gap: 6 }, e.status === 'New' && styles.fresh]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Text variant="label" size={15.5} weight="semibold" numberOfLines={1} style={{ flex: 1 }}>
          {e.customerName}
        </Text>
        <Badge tone={status.tone}>{status.label}</Badge>
      </View>
      <Text variant="label" numberOfLines={1}>
        {e.subject}
      </Text>
      <Text variant="small" numberOfLines={2}>
        {e.messagePreview}
      </Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Text variant="caption" color={colors.royal} numberOfLines={1} style={{ flex: 1 }}>
          {e.relatedItemName ? `About: ${e.relatedItemName}` : ''}
        </Text>
        <Text variant="caption">{relativeTime(e.createdAt)}</Text>
      </View>
    </Card>
  )
}

const styles = StyleSheet.create({
  fresh: { borderColor: colors.lavenderStrong, borderLeftWidth: 4, borderLeftColor: colors.purple },
})
