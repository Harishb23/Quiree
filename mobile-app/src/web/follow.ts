import { router } from 'expo-router'
import { config } from '@/config'
import { openUrl } from '@/lib/share'

/** A link from a page to another place on the website: the app's own screen where it has one. */
export function followLink(to: string) {
  if (/^\/(p|business|bq)\/[^/]+/.test(to) || to === '/register' || to === '/') router.push(to as never)
  else void openUrl(`${config.origin}${to}`)
}
