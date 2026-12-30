import type { AccountType, CurrentUser } from '@/types/api'

/**
 * Personal accounts use profile modes; business accounts manage business profiles; admins only see the admin
 * panel. Each has its own area of the app (the API enforces the same split).
 */
export const PERSONAL_HOME = '/personal'
export const BUSINESS_HOME = '/manage'
export const ADMIN_HOME = '/admin'

type HomeUser = Pick<CurrentUser, 'accountType'> & { role?: CurrentUser['role'] }
export type Area = 'personal' | 'business' | 'admin'

export const areaOf = (user: HomeUser): Area => (user.role === 'Admin' ? 'admin' : user.accountType === 'Business' ? 'business' : 'personal')

export function homeOf(user: HomeUser | null | undefined): string {
  if (!user) return '/'
  const area = areaOf(user)
  return area === 'admin' ? ADMIN_HOME : area === 'business' ? BUSINESS_HOME : PERSONAL_HOME
}

/** Where someone starts who has only just signed up: right at making their first card or shop page. */
export function firstPageOf(user: HomeUser): string {
  const area = areaOf(user)
  return area === 'personal' ? '/personal/mode/new?welcome=1' : area === 'business' ? '/manage/new?welcome=1' : homeOf(user)
}

/** Base path of the screens both account types share (templates, plans, settings). */
export const accountBase = (type: AccountType | undefined) => (type === 'Business' ? BUSINESS_HOME : PERSONAL_HOME)

/** Reads "?type=business" from links such as "/register?type=business". */
export const accountTypeFrom = (value: string | string[] | undefined): AccountType =>
  (Array.isArray(value) ? value[0] : value)?.toLowerCase() === 'business' ? 'Business' : 'Personal'
