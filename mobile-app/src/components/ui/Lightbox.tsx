import { useRef, useState, type ComponentRef } from 'react'
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native'
import { FadeIn, FadeOut } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { colors } from '@/theme'
import { Img } from './Avatar'
import { IconButton } from './Button'
import { ChevronLeft, ChevronRight, X } from './icons'
import { MotionView } from './MotionView'
import { PageClock } from './PageClock'
import { Portal, useBackButton, useCover } from './Portal'
import { Text } from './Text'

export interface Photo {
  url: string
  caption?: string | null
}

/** Full-screen photo viewer: swipe between photos, tap ✕ or use the back button to close. */
export function Lightbox({ photos, index, onClose }: { photos: Photo[]; index: number | null; onClose: () => void }) {
  if (index == null || !photos[index]) return null
  return (
    <Portal>
      <Viewer photos={photos} start={index} onClose={onClose} />
    </Portal>
  )
}

function Viewer({ photos, start, onClose }: { photos: Photo[]; start: number; onClose: () => void }) {
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const pager = useRef<ComponentRef<typeof ScrollView>>(null)
  const [at, setAt] = useState(start)
  const cover = useCover()
  useBackButton(onClose)

  function go(to: number) {
    const next = (to + photos.length) % photos.length
    pager.current?.scrollTo({ x: next * width, animated: Math.abs(next - at) === 1 })
    setAt(next)
  }

  const caption = photos[at]?.caption
  return (
    <MotionView entering={FadeIn.duration(160)} exiting={FadeOut.duration(140)} style={[cover, { backgroundColor: 'rgba(14, 8, 22, 0.97)' }]} accessibilityViewIsModal>
      <PageClock style="light" />
      <ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: start * width, y: 0 }}
        onLayout={() => pager.current?.scrollTo({ x: at * width, animated: false })}
        onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
      >
        {photos.map((p, i) => (
          <View key={`${p.url}-${i}`} style={{ width, height, alignItems: 'center', justifyContent: 'center', padding: 12 }}>
            {/* Neighbours only: a gallery can hold 60 photos. */}
            {Math.abs(i - at) <= 1 && <Img src={p.url} label={p.caption ?? `Photo ${i + 1}`} contentFit="contain" style={{ width: '100%', height: '100%', backgroundColor: 'transparent' }} />}
          </View>
        ))}
      </ScrollView>
      <IconButton icon={X} label="Close photo" color={colors.white} onPress={onClose} style={[styles.button, { position: 'absolute', right: 16, top: insets.top + 10 }]} />
      <View style={[styles.foot, { bottom: insets.bottom + 16 }]} pointerEvents="box-none">
        {caption ? (
          <Text color={colors.white} align="center">
            {caption}
          </Text>
        ) : null}
        {photos.length > 1 && (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
            <IconButton icon={ChevronLeft} label="Previous photo" color={colors.white} onPress={() => go(at - 1)} style={styles.button} />
            <Text variant="label" color={colors.white}>
              {at + 1} / {photos.length}
            </Text>
            <IconButton icon={ChevronRight} label="Next photo" color={colors.white} onPress={() => go(at + 1)} style={styles.button} />
          </View>
        )}
      </View>
    </MotionView>
  )
}

const styles = StyleSheet.create({
  button: { backgroundColor: 'rgba(255, 255, 255, 0.16)' },
  foot: { position: 'absolute', left: 20, right: 20, alignItems: 'center', gap: 12 },
})
