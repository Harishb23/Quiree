import { useEffect } from 'react'
import { router, useIsFocused } from 'expo-router'

/**
 * Sends someone on to another page. Unlike the router's own <Redirect>, it waits until a sign-in or sign-out has
 * finished swapping the available pages; redirecting in the middle of that swap gets lost.
 */
export function RedirectTo({ href, withAnchor = false }: { href: string; /** Puts the home page of that area underneath, for "back". */ withAnchor?: boolean }) {
  const focused = useIsFocused()
  useEffect(() => {
    if (!focused) return
    const timer = setTimeout(() => router.replace(href as never, { withAnchor }), 0)
    return () => clearTimeout(timer)
  }, [focused, href, withAnchor])
  return null
}
