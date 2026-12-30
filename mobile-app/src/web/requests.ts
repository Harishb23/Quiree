import type { PublicProfile } from '@/types/api'
import type { PublicBusiness } from '@/types/business'
import { isOnPhone, type PageRequest } from './pageScript'

export interface ShopTarget {
  open: string
  id?: string
}

type How = Pick<PageRequest, 'preview' | 'quiet' | 'home'>

/** Pictures still on the phone are left out: the page can't reach them until they are saved. */
const online = (url: string | null) => (isOnPhone(url) ? null : url)

export function profileRequest(profile: PublicProfile, how: How): PageRequest {
  const slug = encodeURIComponent(profile.slug)
  return { ...how, path: `/p/${slug}`, api: `/api/public/${slug}`, data: { ...profile, photoUrl: online(profile.photoUrl) } }
}

export function shopRequest(business: PublicBusiness, { target, ...how }: How & { target?: ShopTarget | null }): PageRequest {
  const slug = encodeURIComponent(business.slug)
  const query = target ? `?open=${encodeURIComponent(target.open)}${target.id ? `&id=${encodeURIComponent(target.id)}` : ''}` : ''
  return { ...how, path: `/business/${slug}${query}`, api: `/api/public/businesses/${slug}`, data: { ...business, logoUrl: online(business.logoUrl), coverUrl: online(business.coverUrl) } }
}
