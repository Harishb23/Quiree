import { useEffect, type ReactNode } from 'react'
import { Keyboard } from 'react-native'
import { FadeIn, FadeOut } from 'react-native-reanimated'
import { colors } from '@/theme'
import { MotionView } from './MotionView'
import { Portal, useBackButton, useCover } from './Portal'

/** Covers the whole screen, e.g. to show a page exactly as visitors see it. The content brings its own close button. */
export function FullScreen({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null
  return (
    <Portal>
      <Page onClose={onClose}>{children}</Page>
    </Portal>
  )
}

function Page({ onClose, children }: { onClose: () => void; children: ReactNode }) {
  const cover = useCover()
  useBackButton(onClose)
  useEffect(() => Keyboard.dismiss(), [])
  return (
    <MotionView entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} style={[cover, { backgroundColor: colors.white }]} accessibilityViewIsModal>
      {children}
    </MotionView>
  )
}
