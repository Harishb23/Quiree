import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { BackHandler, StyleSheet, View } from 'react-native'
import { useIsFocused } from 'expo-router'

interface PortalApi {
  set: (key: string, node: ReactNode, front: boolean) => void
  remove: (key: string) => void
}

const PortalContext = createContext<PortalApi | null>(null)
const FrontContext = createContext(true)

/**
 * Draws sheets and dialogs above every screen, in the order they opened. They are ordinary views instead of native
 * modal windows, so stacking (a picker on top of a form) and the keyboard behave the same on every phone.
 */
export function PortalProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<{ key: string; node: ReactNode; front: boolean }[]>([])
  const api = useMemo<PortalApi>(
    () => ({
      set: (key, node, front) => {
        const entry = { key, node, front }
        setEntries((list) => (list.some((e) => e.key === key) ? list.map((e) => (e.key === key ? entry : e)) : [...list, entry]))
      },
      remove: (key) => setEntries((list) => list.filter((e) => e.key !== key)),
    }),
    [],
  )
  const covered = entries.some((e) => e.front)
  return (
    <PortalContext.Provider value={api}>
      <View
        style={{ flex: 1 }}
        // Screen readers stay inside the open sheet.
        accessibilityElementsHidden={covered}
        importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}
      >
        {children}
      </View>
      {entries.map((e) => (
        <FrontContext.Provider key={e.key} value={e.front}>
          {e.node}
        </FrontContext.Provider>
      ))}
    </PortalContext.Provider>
  )
}

/**
 * Belongs to the page it is used on. When a link from another app opens a different page in front, the sheet hides
 * (keeping what was typed) until its own page is back. Its outermost view takes its style from `useCover`.
 */
export function Portal({ children }: { children: ReactNode }) {
  const api = useContext(PortalContext)
  if (!api) throw new Error('Portal must be used inside <PortalProvider>')
  const key = useId()
  const page = useIsFocused()
  // A sheet can open another one (a picker inside a form); that one follows it.
  const front = useInFront() && page
  useLayoutEffect(() => api.set(key, children, front), [api, key, children, front])
  useEffect(() => () => api.remove(key), [api, key])
  return null
}

/** False while the page this sheet belongs to is behind another one. */
export function useInFront() {
  return useContext(FrontContext)
}

/** Style for the outermost view inside a Portal: covers the whole app while its page is in front. */
export function useCover() {
  return useInFront() ? StyleSheet.absoluteFill : styles.hidden
}

/** What the phone's back button does while a sheet or full page is open. */
export function useBackButton(run: () => void, active = true) {
  const front = useInFront()
  const latest = useRef(run)
  useEffect(() => {
    latest.current = run
  })
  useEffect(() => {
    if (!active || !front) return
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      latest.current()
      return true
    })
    return () => sub.remove()
  }, [active, front])
}

const styles = StyleSheet.create({
  hidden: { display: 'none' },
})
