import { RedirectTo } from '@/components/RedirectTo'
import { useAuth } from '@/context/AuthContext'
import { areaOf } from '@/lib/accounts'
import { lastShop } from '@/lib/lastShop'

/** Where "My QR code" on the app's icon leads: right to the code to hold up, whoever uses this phone. */
export default function MyQr() {
  const { user, last } = useAuth()
  // The code still works after a session has run out; it is kept on this phone.
  const person = user ?? last
  const area = person ? areaOf(person) : null
  const shop = area === 'business' ? lastShop.get() : null
  const code = shop ? `/shop-qr/${shop}` : person && area === 'personal' ? `/q/${person.publicSlug}` : null
  return <RedirectTo href={code ?? '/'} withAnchor={!!code} />
}
