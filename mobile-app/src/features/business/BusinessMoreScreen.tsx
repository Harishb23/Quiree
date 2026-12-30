import { MoreScreen, type MoreItem } from '@/features/account/MoreScreen'
import { ChartColumn, Crown, ExternalLink, Megaphone, Palette, Settings, Star, Store, Building2, UserRound } from '@/components/ui/icons'
import { useBusiness } from '@/context/BusinessContext'

/** Everything about this business that isn't a tab, then the account itself. */
export function BusinessMoreScreen() {
  const { business, can, base } = useBusiness()
  const shop: MoreItem[] = [
    ...(can('Manager') ? [{ icon: Building2, title: 'Edit my page', subtitle: 'Details, opening hours, design and links', href: `${base}/profile` }] : []),
    { icon: ChartColumn, title: 'Visitors', subtitle: 'Views, scans and taps', href: `${base}/analytics` },
    { icon: Star, title: 'Reviews', subtitle: 'Approve, hide and reply', href: `${base}/reviews` },
    { icon: Megaphone, title: 'QR campaigns', subtitle: 'Codes for tables, packaging and posters', href: `${base}/campaigns` },
    { icon: Settings, title: 'Business settings', subtitle: 'Online or hidden, link, team', href: `${base}/settings` },
    ...(business.status === 'Published' ? [{ icon: ExternalLink, title: 'See my page', subtitle: 'Exactly what customers see', href: `/business/${business.slug}?from=app` }] : []),
  ]
  return (
    <MoreScreen
      groups={[
        { title: business.name, items: shop },
        {
          title: 'Account',
          items: [
            { icon: Store, title: 'My businesses', href: '/manage', goesBack: true },
            { icon: Palette, title: 'Designs', subtitle: 'Choose how your page looks', href: '/manage/templates' },
            { icon: Crown, gold: true, title: 'Plans & billing', href: '/manage/subscription' },
            { icon: UserRound, title: 'Account settings', subtitle: 'Password and data', href: '/manage/settings' },
          ],
        },
      ]}
    />
  )
}
