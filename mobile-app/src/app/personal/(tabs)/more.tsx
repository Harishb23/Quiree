import { MoreScreen } from '@/features/account/MoreScreen'
import { Crown, Eye, Settings, User } from '@/components/ui/icons'
import { useAuth } from '@/context/AuthContext'

export default function PersonalMore() {
  const { user } = useAuth()
  return (
    <MoreScreen
      groups={[
        {
          title: 'Account',
          items: [
            { icon: User, title: 'My Profile', subtitle: 'Photo, contact details, summary and links', href: '/personal/profile' },
            { icon: Eye, title: 'See my page', subtitle: 'Exactly what others see', href: `/p/${user?.publicSlug}?from=app` },
            { icon: Crown, title: 'Plans & Billing', href: '/personal/subscription', gold: true },
            { icon: Settings, title: 'Account settings', subtitle: 'Privacy, password and sign-in', href: '/personal/settings' },
          ],
        },
      ]}
    />
  )
}
