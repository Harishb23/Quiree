import { Tabs } from 'expo-router'
import { TabBar } from '@/components/TabBar'
import { ChartColumn, CreditCard, Menu, Receipt, Users } from '@/components/ui/icons'

const ICONS = { index: ChartColumn, users: Users, subscriptions: CreditCard, payments: Receipt, more: Menu }

export default function AdminTabs() {
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} icons={ICONS} />}>
      <Tabs.Screen name="index" options={{ title: 'Overview' }} />
      <Tabs.Screen name="users" options={{ title: 'Users' }} />
      <Tabs.Screen name="subscriptions" options={{ title: 'Plans sold' }} />
      <Tabs.Screen name="payments" options={{ title: 'Payments' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  )
}
