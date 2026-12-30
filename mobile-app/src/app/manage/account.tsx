import { Crown, Palette, Settings } from '@/components/ui/icons'
import { MoreScreen } from '@/features/account/MoreScreen'

export default function Page() {
  return (
    <MoreScreen
      title="Account"
      back="/manage"
      groups={[
        {
          items: [
            { icon: Palette, title: 'Designs', subtitle: 'Choose how your page looks', href: '/manage/templates' },
            { icon: Crown, gold: true, title: 'Plans & billing', href: '/manage/subscription' },
            { icon: Settings, title: 'Account settings', subtitle: 'Password and data', href: '/manage/settings' },
          ],
        },
      ]}
    />
  )
}
