import { View } from 'react-native'
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg'
import { config } from '@/config'
import { colors, fonts } from '@/theme'
import { Text } from './Text'

/** The Quiree "Q", same shape as the app icon. */
export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 512 512">
      <Defs>
        <LinearGradient id="logo-bg" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#7c4db1" />
          <Stop offset="1" stopColor="#452269" />
        </LinearGradient>
      </Defs>
      <Rect width="512" height="512" rx="128" fill="url(#logo-bg)" />
      <Circle cx="243" cy="238" r="112" stroke="#fff" strokeWidth="54" fill="none" />
      <Path d="M274 270 L378 374" stroke="#d4a94f" strokeWidth="52" strokeLinecap="round" />
    </Svg>
  )
}

export function Logo({ size = 32, color = colors.deep }: { size?: number; color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: size * 0.3 }} accessible accessibilityLabel={config.appName}>
      <LogoMark size={size} />
      <Text style={{ fontFamily: fonts.heavy, fontSize: size * 0.66, lineHeight: size, letterSpacing: -0.5 }} color={color}>
        {config.appName}
      </Text>
    </View>
  )
}
