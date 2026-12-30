import { useState } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import { Image, type ImageProps } from 'expo-image'
import { useOnline } from '@/lib/connection'
import { initials } from '@/lib/format'
import { assetUrl } from '@/lib/url'
import { colors, fonts } from '@/theme'
import { ImageIcon } from './ImageIcon'
import { Text } from './Text'

/** Picture from the website or phone; fades in and is cached. */
export function Img({ src, style, contentFit = 'cover', label, ...rest }: { src: string | null | undefined; label?: string } & Omit<ImageProps, 'source' | 'src'>) {
  const { uri, failed, onError } = usePicture(src)
  if (!uri || failed)
    return (
      <View style={[{ alignItems: 'center', justifyContent: 'center', backgroundColor: colors.soft }, style as StyleProp<ViewStyle>]}>
        <ImageIcon />
      </View>
    )
  return (
    <Image
      {...rest}
      source={{ uri }}
      style={[{ backgroundColor: colors.soft }, style]}
      contentFit={contentFit}
      transition={180}
      accessible={!!label}
      accessibilityLabel={label}
      onError={onError}
    />
  )
}

/** Address of a picture, and whether it couldn't be loaded. One that failed without internet gets a new chance with it. */
function usePicture(src: string | null | undefined) {
  const uri = assetUrl(src)
  const attempt = `${uri} ${useOnline()}`
  const [failed, setFailed] = useState<string | null>(null)
  return { uri, failed: failed === attempt, onError: () => setFailed(attempt) }
}

/** Profile photo, or the person's initials when there is none. */
export function Avatar({ name, src, size = 48, square = false, style }: { name: string; src?: string | null; size?: number; square?: boolean; style?: StyleProp<ViewStyle> }) {
  const { uri, failed, onError } = usePicture(src)
  const shape = { width: size, height: size, borderRadius: square ? size * 0.26 : size / 2 }
  return (
    <View
      accessible
      accessibilityLabel={name}
      style={[shape, { backgroundColor: colors.lavender, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }, style]}
    >
      {uri && !failed ? (
        <Image source={{ uri }} style={{ width: '100%', height: '100%' }} contentFit="cover" transition={180} onError={onError} />
      ) : (
        <Text style={{ fontFamily: fonts.bold, fontSize: size * 0.36, lineHeight: size * 0.46 }} color={colors.royal} allowFontScaling={false}>
          {initials(name) || '?'}
        </Text>
      )}
    </View>
  )
}
