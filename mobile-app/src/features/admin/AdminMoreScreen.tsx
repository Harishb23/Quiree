import { ClipboardList, CreditCard, LayoutTemplate } from '@/components/ui/icons'
import { MoreScreen } from '@/features/account/MoreScreen'

export function AdminMoreScreen() {
  return (
    <MoreScreen
      groups={[
        {
          title: 'Platform',
          items: [
            { icon: LayoutTemplate, title: 'Templates', subtitle: 'Designs, order and plans', href: '/admin/templates' },
            { icon: CreditCard, title: 'Plans', subtitle: 'Prices, limits and features', href: '/admin/plans', gold: true },
            { icon: ClipboardList, title: 'Audit log', subtitle: 'Everything admins changed', href: '/admin/audit' },
          ],
        },
      ]}
    />
  )
}
