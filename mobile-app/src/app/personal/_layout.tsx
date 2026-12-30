import { Stack } from 'expo-router'
import { stackOptions } from '@/components/navigation'

/** Links straight to a detail page keep the tabs underneath, so "back" has somewhere to go. */
export const unstable_settings = { anchor: '(tabs)' }

export default function PersonalLayout() {
  return <Stack screenOptions={stackOptions} />
}
