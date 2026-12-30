import { Stack } from 'expo-router'
import { stackOptions } from '@/components/navigation'

/** Links straight to a business keep the list of businesses underneath, so "back" has somewhere to go. */
export const unstable_settings = { anchor: 'index' }

export default function ManageLayout() {
  return <Stack screenOptions={stackOptions} />
}
