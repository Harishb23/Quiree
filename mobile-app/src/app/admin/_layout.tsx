import { Stack } from 'expo-router'
import { stackOptions } from '@/components/navigation'

export const unstable_settings = { anchor: '(tabs)' }

export default function AdminLayout() {
  return <Stack screenOptions={stackOptions} />
}
