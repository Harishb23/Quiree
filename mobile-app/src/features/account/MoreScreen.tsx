import { View } from 'react-native'
import { router } from 'expo-router'
import Constants from 'expo-constants'
import { Avatar } from '@/components/ui/Avatar'
import { Card, ListRow } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Feedback'
import { CircleHelp, ExternalLink, FileText, History, Info, LogOut, Mail, ScanLine, type LucideIcon } from '@/components/ui/icons'
import { Screen } from '@/components/ui/Screen'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { useAuth } from '@/context/AuthContext'
import { useSubscription } from '@/hooks/useSubscription'
import { areaOf } from '@/lib/accounts'
import { useLogout } from './useLogout'

export interface MoreItem {
  icon: LucideIcon
  title: string
  subtitle?: string
  href: string
  value?: string
  gold?: boolean
  /** Returns to a screen that is already open underneath, instead of opening it a second time. */
  goesBack?: boolean
}

/** The "More" tab: everything that isn't a tab of its own, plus help and signing out. */
export function MoreScreen({ groups, title = 'More', back }: { groups: { title?: string; items: MoreItem[] }[]; title?: string; back?: string }) {
  const { user } = useAuth()
  const { entitlements } = useSubscription()
  const logout = useLogout()
  if (!user) return null
  const help: MoreItem[] = [
    { icon: ScanLine, title: 'Scan a code', subtitle: 'Open someone’s profile or shop', href: '/scan' },
    { icon: History, title: 'Recently opened', subtitle: 'Profiles and shops you looked at', href: '/recent' },
    { icon: CircleHelp, title: 'How Quiree works', href: '/features' },
    { icon: Mail, title: 'Contact support', href: '/contact' },
    { icon: Info, title: 'About Quiree', href: '/about' },
    { icon: FileText, title: 'Privacy & terms', href: '/privacy' },
  ]
  const tools = help.splice(0, 2)
  return (
    <Screen inTabs={back == null} back={back} title={title}>
      <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        <Avatar name={user.fullName} src={user.photoUrl} size={58} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text variant="h2" numberOfLines={1}>
            {user.fullName}
          </Text>
          <Text variant="caption" numberOfLines={1}>
            {user.email}
          </Text>
          {entitlements && areaOf(user) !== 'admin' && (
            <View style={{ flexDirection: 'row', marginTop: 5 }}>
              <Badge tone={entitlements.isPaid ? 'gold' : 'violet'}>{`${entitlements.planName} plan`}</Badge>
            </View>
          )}
        </View>
      </Card>
      {[...groups, { title: 'Scan and find again', items: tools }, { title: 'Help', items: help }].map((group, g) => (
        <View key={g} style={{ gap: 8 }}>
          {group.title ? (
            <Text variant="overline" style={{ marginLeft: 4 }}>
              {group.title}
            </Text>
          ) : null}
          <Card list>
            {group.items.map((item, i) => (
              <ListRow key={item.title} icon={item.icon} title={item.title} subtitle={item.subtitle} value={item.value} gold={item.gold} last={i === group.items.length - 1} onPress={() => (item.goesBack ? router.dismissTo(item.href as never) : router.push(item.href as never))} right={item.href.startsWith('/p/') || item.href.startsWith('/business/') ? <ExternalLink size={16} color="#9a8fa8" /> : undefined} />
            ))}
          </Card>
        </View>
      ))}
      <Card list>
        <ListRow icon={LogOut} title="Log out" danger last onPress={() => void logout()} right={<View />} />
      </Card>
      <Text variant="caption" align="center">
        {config.appName} {Constants.expoConfig?.version ?? ''}
      </Text>
    </Screen>
  )
}
