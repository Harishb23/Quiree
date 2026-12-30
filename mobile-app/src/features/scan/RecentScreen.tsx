import { ScrollView, StyleSheet, View } from 'react-native'
import { router, useIsFocused } from 'expo-router'
import { FadeOut, LinearTransition } from 'react-native-reanimated'
import { Avatar } from '@/components/ui/Avatar'
import { Button, IconButton } from '@/components/ui/Button'
import { Card, SectionTitle } from '@/components/ui/Card'
import { EmptyState } from '@/components/ui/Feedback'
import { ChevronRight, History, ScanLine, X } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { Press } from '@/components/ui/Press'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { useUi } from '@/context/UiContext'
import { relativeTime } from '@/lib/insights'
import { recents, useRecents, type Recent } from '@/lib/recents'
import { colors } from '@/theme'

const open = (r: Recent) => router.push(`/${r.kind === 'shop' ? 'business' : 'p'}/${r.slug}?from=recent` as never)

/** The people and shops whose pages were opened on this phone, so that nobody met once is lost again. */
export function RecentScreen() {
  const ui = useUi()
  const { list, setList } = useRecents(useIsFocused())

  async function clear() {
    if (!(await ui.confirm({ title: 'Clear this list?', message: 'The profiles and shops themselves stay as they are.', confirmLabel: 'Clear' }))) return
    await recents.clear()
    setList([])
  }

  function remove(item: Recent) {
    void recents.remove(item)
    setList((all) => all?.filter((r) => r !== item))
  }

  return (
    <Screen
      title="Recently opened"
      subtitle="Only you can see this, on this phone"
      back="/"
      actions={
        list?.length ? (
          <Button size="sm" variant="ghost" onPress={() => void clear()}>
            Clear
          </Button>
        ) : undefined
      }
    >
      {list?.length === 0 && (
        <EmptyState
          icon={History}
          title="Nothing here yet"
          text="Profiles and shops you open appear here, so you find them again without scanning."
          action={
            <Button icon={ScanLine} onPress={() => router.push('/scan')}>
              Scan a code
            </Button>
          }
        />
      )}
      {!!list?.length && (
        <Card list>
          {list.map((r, i) => (
            <MotionView key={`${r.kind} ${r.slug}`} layout={LinearTransition} exiting={FadeOut.duration(160)} style={[styles.row, i < list.length - 1 && styles.line]}>
              <Press onPress={() => open(r)} accessibilityLabel={`Open ${r.name}`} scaleTo={0.985} style={styles.body}>
                <Avatar name={r.name} src={r.photoUrl} size={46} square={r.kind === 'shop'} />
                <View style={{ flex: 1, minWidth: 0 }}>
                  <Text variant="label" size={15} numberOfLines={1}>
                    {r.name}
                  </Text>
                  <Text variant="caption" numberOfLines={1}>
                    {[r.note, relativeTime(new Date(r.at).toISOString())].filter(Boolean).join(' · ')}
                  </Text>
                </View>
              </Press>
              <IconButton icon={X} label={`Remove ${r.name} from this list`} size={36} onPress={() => remove(r)} />
            </MotionView>
          ))}
        </Card>
      )}
    </Screen>
  )
}

/** The last few of them, for the home page. Takes no room as long as there are none. */
export function RecentRow() {
  const { list } = useRecents(useIsFocused())
  if (!list?.length) return null
  return (
    <Card style={{ gap: 12 }}>
      <SectionTitle
        title="Recently opened"
        style={{ marginTop: 0 }}
        action={
          <Button size="sm" variant="ghost" iconRight={ChevronRight} onPress={() => router.push('/recent')}>
            See all
          </Button>
        }
      />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 14 }}>
        {list.slice(0, 8).map((r) => (
          <Press key={`${r.kind} ${r.slug}`} onPress={() => open(r)} accessibilityLabel={`Open ${r.name}`} style={{ width: 68, alignItems: 'center', gap: 6 }}>
            <Avatar name={r.name} src={r.photoUrl} size={56} square={r.kind === 'shop'} />
            <Text variant="caption" align="center" numberOfLines={1} color={colors.text}>
              {r.kind === 'shop' ? r.name : r.name.split(' ')[0]}
            </Text>
          </Press>
        ))}
      </ScrollView>
    </Card>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  body: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 11 },
  line: { borderBottomWidth: 1, borderBottomColor: colors.border },
})
