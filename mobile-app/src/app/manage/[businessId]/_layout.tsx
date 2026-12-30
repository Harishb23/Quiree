import { Stack, useLocalSearchParams } from 'expo-router'
import { stackOptions } from '@/components/navigation'
import { BusinessGate } from '@/features/business/BusinessGate'

export const unstable_settings = { anchor: '(tabs)' }

export default function BusinessLayout() {
  const { businessId = '' } = useLocalSearchParams<{ businessId: string }>()
  return (
    <BusinessGate key={businessId} id={businessId}>
      <Stack screenOptions={stackOptions} />
    </BusinessGate>
  )
}
