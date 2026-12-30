/** When a sign-in token runs out, read from the token itself. Null when it doesn't say. */
export function tokenEnd(token: string): number | null {
  try {
    const part = token.split('.')[1]!.replace(/-/g, '+').replace(/_/g, '/')
    const { exp } = JSON.parse(atob(part.padEnd(Math.ceil(part.length / 4) * 4, '='))) as { exp?: unknown }
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

export const hasRunOut = (token: string, now = Date.now()) => (tokenEnd(token) ?? Infinity) <= now
