/**
 * Where a scanned code leads inside the app, or null when it isn't a profile or business code.
 * Codes printed for any address of the site work (the domain may change); only the path decides.
 */
export function scanTarget(text: string): string | null {
  let url: URL
  try {
    url = new URL(text.trim())
  } catch {
    return null
  }
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return null
  const [kind, id, ...rest] = url.pathname.split('/').filter(Boolean)
  if (!kind || !id || rest.length || !/^[\w.~-]{1,120}$/.test(id)) return null
  switch (kind.toLowerCase()) {
    case 'p':
    case 'q': // A "show my QR" link leads to that person's profile.
      return `/p/${id}?from=app`
    case 'business':
      return `/business/${id}?from=app`
    case 'bq':
      return `/bq/${id}`
    default:
      return null
  }
}
