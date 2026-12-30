import { useState } from 'react'
import { View } from 'react-native'
import { adminApi } from '@/api/endpoints'
import { Avatar } from '@/components/ui/Avatar'
import { Card } from '@/components/ui/Card'
import { Pagination } from '@/components/ui/Controls'
import { Badge, EmptyState, ErrorState, SkeletonList } from '@/components/ui/Feedback'
import { SearchField } from '@/components/ui/Field'
import { Users } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useAsync, useReloadOnFocus } from '@/hooks/useAsync'
import { useDebounced } from '@/hooks/useDebounced'
import { facts, formatDate, plural } from '@/lib/format'

const PAGE_SIZE = 20

export function AdminUsersScreen() {
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const query = useDebounced(search.trim(), 350)
  const list = useAsync(() => adminApi.users({ search: query || undefined, page, pageSize: PAGE_SIZE }), [query, page])
  useReloadOnFocus(list.reload)
  return (
    <Screen inTabs title="Users" subtitle={list.data ? plural(list.data.total, 'account') : undefined} onRefresh={list.reload}>
      <SearchField
        value={search}
        placeholder="Search name or email"
        onChangeText={(v) => {
          setSearch(v)
          setPage(1)
        }}
      />
      {!list.data ? (
        list.error ? (
          <ErrorState message={list.error} onRetry={() => void list.reload()} />
        ) : (
          <SkeletonList rows={5} height={96} />
        )
      ) : list.data.items.length === 0 ? (
        <EmptyState icon={Users} title="No users found" text="Try a different name or email." />
      ) : (
        <>
          <View style={{ gap: 11, opacity: list.loading ? 0.6 : 1 }}>
            {list.data.items.map((u) => (
              <Card key={u.id} style={{ flexDirection: 'row', gap: 13 }}>
                <Avatar name={u.fullName} size={44} />
                <View style={{ flex: 1, minWidth: 0, gap: 3 }}>
                  <Text variant="label" size={15} weight="semibold" numberOfLines={1}>
                    {u.fullName}
                  </Text>
                  <Text variant="caption" numberOfLines={1} selectable>
                    {u.email}
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 3 }}>
                    {u.role === 'Admin' ? <Badge tone="violet">Admin</Badge> : <Badge tone="gray">{u.accountType}</Badge>}
                    <Badge tone={u.planName ? 'gold' : 'green'}>{u.planName ?? 'Free'}</Badge>
                  </View>
                  <Text variant="caption" style={{ marginTop: 3 }}>
                    {facts(`Joined ${formatDate(u.createdAt)}`, `Last login ${formatDate(u.lastLoginAt) || '–'}`, u.planName && u.expiresAt && `Plan until ${formatDate(u.expiresAt)}`)}
                  </Text>
                </View>
              </Card>
            ))}
          </View>
          <Pagination page={page} pageSize={PAGE_SIZE} total={list.data.total} onPage={setPage} />
        </>
      )}
    </Screen>
  )
}
