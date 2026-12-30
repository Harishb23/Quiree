import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react'
import { PixelRatio, Platform, View } from 'react-native'
import { captureRef } from 'react-native-view-shot'

/**
 * Turns app artwork (a QR card) into a sharp PNG. The artwork is laid out off-screen at the size needed for
 * `pixels`, photographed and removed again. Render `stage` anywhere on the page.
 */
export function useCapture(pixels: number, render: (width: number) => ReactNode) {
  const box = useRef<ComponentRef<typeof View>>(null)
  const waiting = useRef<{ resolve: (uri: string) => void; reject: (e: unknown) => void } | null>(null)
  const [active, setActive] = useState(false)

  const capture = useCallback(
    () =>
      new Promise<string>((resolve, reject) => {
        waiting.current?.reject(new Error('Replaced by a newer request.'))
        waiting.current = { resolve, reject }
        setActive(true)
      }),
    [],
  )

  useEffect(() => {
    if (!active) return
    // Gives fonts and the centre picture a moment to appear.
    const timer = setTimeout(() => {
      captureRef(box, { format: 'png', quality: 1, result: Platform.OS === 'web' ? 'data-uri' : 'tmpfile' })
        .then((uri) => waiting.current?.resolve(uri))
        .catch((e: unknown) => waiting.current?.reject(e))
        .finally(() => {
          waiting.current = null
          setActive(false)
        })
    }, 500)
    return () => clearTimeout(timer)
  }, [active])

  const stage = active ? (
    <View style={{ position: 'absolute', left: -20000, top: 0 }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" aria-hidden>
      <View ref={box} collapsable={false}>
        {render(pixels / PixelRatio.get())}
      </View>
    </View>
  ) : null

  return { stage, capture }
}
