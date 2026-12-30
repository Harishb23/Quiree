import { useMemo, useState } from 'react'
import { View } from 'react-native'
import { Image } from 'expo-image'
import Svg, { Path } from 'react-native-svg'
import { Text } from '@/components/ui/Text'
import { assetUrl } from '@/lib/url'
import { fonts } from '@/theme'
import { plainModules } from './matrix'

const QR = 600
const PAD = 48
const TOTAL = QR + PAD * 2

export interface StyledQrProps {
  /** What the code opens. */
  url: string
  width: number
  foregroundColor: string
  backgroundColor: string
  /** Picture shown in the centre. */
  logoUrl?: string | null
  showLogo?: boolean
  /** Caption under the code, e.g. "Scan for menu". */
  frameText?: string | null
  /** Small label above the caption, e.g. "Table 4". */
  label?: string | null
}

/** QR code in the owner's colours, with their logo and a caption. */
export function StyledQr({ url, width, foregroundColor, backgroundColor, logoUrl, showLogo = true, frameText, label }: StyledQrProps) {
  const u = width / TOTAL
  const src = showLogo ? assetUrl(logoUrl) : undefined
  const [failed, setFailed] = useState<string | null>(null)
  const logo = src && failed !== src ? src : null
  const q = useMemo(() => plainModules(url, 1000, !!logo), [url, logo])
  const size = QR * u
  const m = size / q.n
  const pad = m * 0.4
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={label ? `QR code: ${label}` : 'QR code'}
      style={{ width, backgroundColor, borderRadius: 36 * u, padding: PAD * u, paddingBottom: label || frameText ? 30 * u : PAD * u, alignItems: 'center' }}
    >
      <View>
        <Svg width={size} height={size} viewBox="0 0 1000 1000">
          <Path d={q.path} fill={foregroundColor} />
        </Svg>
        {logo && (
          <View
            style={{
              position: 'absolute',
              left: q.logoStart * m - pad,
              top: q.logoStart * m - pad,
              width: q.logoModules * m + pad * 2,
              height: q.logoModules * m + pad * 2,
              borderRadius: m * 1.4,
              padding: pad,
              backgroundColor,
            }}
          >
            <Image source={{ uri: logo }} style={{ flex: 1, borderRadius: m }} contentFit="cover" onError={() => setFailed(logo)} />
          </View>
        )}
      </View>
      {label ? (
        <Text allowFontScaling={false} numberOfLines={1} color={foregroundColor} style={{ fontFamily: fonts.semibold, fontSize: 30 * u, lineHeight: 38 * u, opacity: 0.75, marginTop: 22 * u }}>
          {label}
        </Text>
      ) : null}
      {frameText ? (
        <Text allowFontScaling={false} numberOfLines={1} color={foregroundColor} style={{ fontFamily: fonts.heavy, fontSize: 40 * u, lineHeight: 50 * u, marginTop: label ? 0 : 26 * u }}>
          {frameText}
        </Text>
      ) : null}
    </View>
  )
}
