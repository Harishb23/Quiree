import { router } from 'expo-router'
import { Button } from '@/components/ui/Button'
import { House, SearchX } from '@/components/ui/icons'
import { PublicMessage } from '@/features/public/Unavailable'

export default function NotFound() {
  return (
    <PublicMessage
      icon={SearchX}
      title="Page not found"
      text="This link doesn’t lead anywhere in the app, or it may have moved."
      action={
        <Button icon={House} onPress={() => router.replace('/')}>
          Go to start
        </Button>
      }
    />
  )
}
