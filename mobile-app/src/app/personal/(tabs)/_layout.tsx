import { router, Tabs } from 'expo-router'
import { TabBar } from '@/components/TabBar'
import { House, Layers, Menu, Palette, QrCode } from '@/components/ui/icons'
import { useAuth } from '@/context/AuthContext'

const ICONS = { index: House, modes: Layers, qr: QrCode, templates: Palette, more: Menu }

export default function PersonalTabs() {
  const { user } = useAuth()
  return (
    <Tabs screenOptions={{ headerShown: false }} tabBar={(props) => <TabBar {...props} icons={ICONS} raised="qr" onHold={() => user && router.push(`/q/${user.publicSlug}` as never)} />}>
      <Tabs.Screen name="index" options={{ title: 'Home' }} />
      <Tabs.Screen name="modes" options={{ title: 'My cards' }} />
      <Tabs.Screen name="qr" options={{ title: 'My QR' }} />
      <Tabs.Screen name="templates" options={{ title: 'Designs' }} />
      <Tabs.Screen name="more" options={{ title: 'More' }} />
    </Tabs>
  )
}
