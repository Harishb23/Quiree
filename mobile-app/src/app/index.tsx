import { RedirectTo } from '@/components/RedirectTo'
import { useAuth } from '@/context/AuthContext'
import { WelcomeBackScreen } from '@/features/account/WelcomeBackScreen'
import { OfflineScreen } from '@/features/marketing/OfflineScreen'
import { WelcomeScreen } from '@/features/marketing/WelcomeScreen'
import { firstPageOf, homeOf } from '@/lib/accounts'

export default function Index() {
  const { status, user, last, isNew } = useAuth()
  if (status === 'offline') return <OfflineScreen />
  if (user) return isNew ? <RedirectTo href={firstPageOf(user)} withAnchor /> : <RedirectTo href={homeOf(user)} />
  return last ? <WelcomeBackScreen person={last} /> : <WelcomeScreen />
}
