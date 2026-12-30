import { useEffect } from 'react'

/** In a browser the app shows its own version: the website is one address away there. */
export function WebPage({ onFail }: { onFail: () => void }) {
  useEffect(() => onFail(), [onFail])
  return null
}
