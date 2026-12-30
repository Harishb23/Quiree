import { useId, useMemo } from 'react'
import { View } from 'react-native'
import { LinearGradient as Gradient } from 'expo-linear-gradient'
import Svg, { Circle, Defs, G, LinearGradient, Path, Rect, Stop, Text as SvgText } from 'react-native-svg'
import { ScanLine } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { config } from '@/config'
import { colors, fonts, gradients } from '@/theme'
import { brandedModules } from './matrix'

// Card proportions, in the same units as the website's artwork.
const MARGIN = 40
const HEADER = 150
const BORDER = 20
const QUIET = 72
const QR = 660
const BAND = 170
const CARD_W = QR + 2 * QUIET + 2 * BORDER + 2 * MARGIN

interface QrArtProps {
  url: string
  width: number
  /** Whose code it is: a shop's own name, otherwise the app's. */
  name?: string
}

/** One line of artwork text. Long shop names get smaller instead of running off the card. */
function Line({ size, room, color, children }: { size: number; room: number; color: string; children: string }) {
  const fitted = Math.min(size, room / Math.max(1, children.length * 0.62))
  const tiny = fitted < size * 0.5
  const fontSize = tiny ? size * 0.5 : fitted
  return (
    <Text allowFontScaling={false} numberOfLines={1} color={color} align="center" style={{ maxWidth: room, fontFamily: fonts.heavy, fontSize, lineHeight: size * 1.2, letterSpacing: -fontSize * 0.01 }}>
      {children}
    </Text>
  )
}

/** Quiree's own mark, or the first letter of a shop's name. */
function Mark({ name, gradient }: { name: string; gradient: string }) {
  const initial = (name.trim()[0] ?? 'Q').toUpperCase()
  return (
    <>
      <Rect width={512} height={512} rx={133} fill={`url(#${gradient})`} />
      {initial === 'Q' ? (
        <>
          <Circle cx={250} cy={244} r={118} stroke="#ffffff" strokeWidth={58} fill="none" />
          <Path d="M282 276 L390 384" stroke="#ffffff" strokeWidth={54} strokeLinecap="round" />
        </>
      ) : (
        <SvgText x={256} y={366} textAnchor="middle" fontFamily={fonts.heavy} fontSize={318} fill="#ffffff">
          {initial}
        </SvgText>
      )}
    </>
  )
}

const BrandGradient = ({ id }: { id: string }) => (
  <Defs>
    <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
      <Stop offset="0" stopColor="#6b3fa0" />
      <Stop offset="1" stopColor="#452269" />
    </LinearGradient>
  </Defs>
)

/** Several codes can be on screen at once, and each looks its colours up by name. */
const useOwnId = () => `qr${useId().replace(/\W/g, '')}`

/** The scannable part: rounded modules, gradient corner eyes and the brand mark in the centre. */
function BrandedMatrix({ url, size, name }: { url: string; size: number; name: string }) {
  const q = useMemo(() => brandedModules(url, 1000), [url])
  const brand = useOwnId()
  const { m, n } = q
  const eyes = [
    [0, 0],
    [0, n - 7],
    [n - 7, 0],
  ] as const
  const logo = q.logoModules * m
  return (
    <Svg width={size} height={size} viewBox="0 0 1000 1000">
      <BrandGradient id={brand} />
      <Path d={q.path} fill="#30243d" />
      {eyes.map(([r, c]) => (
        <G key={`${r}-${c}`}>
          <Rect x={c * m + m / 2} y={r * m + m / 2} width={6 * m} height={6 * m} rx={1.9 * m} fill="none" stroke="#5a338a" strokeWidth={m} />
          <Rect x={(c + 2) * m} y={(r + 2) * m} width={3 * m} height={3 * m} rx={0.9 * m} fill="#58308b" />
        </G>
      ))}
      <G x={q.logoStart * m} y={q.logoStart * m} scale={logo / 512}>
        <Mark name={name} gradient={brand} />
      </G>
    </Svg>
  )
}

/** Branded "Scan to Open" card: name, gradient frame and the code. */
export function BrandedQrCard({ url, width, name = config.appName }: QrArtProps) {
  const u = width / CARD_W
  const brand = useOwnId()
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`QR code: scan to open ${name}`}>
      <Gradient colors={['#ffffff', '#f1ecfa']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ width, borderRadius: 56 * u, padding: MARGIN * u }}>
        <View style={{ height: HEADER * u, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 22 * u, paddingBottom: 20 * u }}>
          <Svg width={104 * u} height={104 * u} viewBox="0 0 512 512">
            <BrandGradient id={brand} />
            <Mark name={name} gradient={brand} />
          </Svg>
          <Line size={78 * u} room={690 * u} color={colors.deep}>
            {name}
          </Line>
        </View>
        <Gradient colors={gradients.brand} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ borderRadius: 70 * u, padding: BORDER * u, paddingBottom: 0 }}>
          <View style={{ backgroundColor: '#ffffff', borderRadius: 52 * u, padding: QUIET * u }}>
            <BrandedMatrix url={url} size={QR * u} name={name} />
          </View>
          <View style={{ height: BAND * u, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 34 * u }}>
            <ScanLine size={84 * u} color="#ffffff" />
            <View style={{ alignItems: 'center' }}>
              <Line size={50 * u} room={620 * u} color="#ffffff">
                Scan to Open
              </Line>
              <Line size={56 * u} room={620 * u} color={colors.gold}>
                {name}
              </Line>
            </View>
          </View>
        </Gradient>
      </Gradient>
    </View>
  )
}

const TILE_PAD = 96
const TILE_QR = 800
const TILE_W = TILE_QR + 2 * TILE_PAD

/** Compact white tile, made for the phone's photo widget. */
export function BrandedQrTile({ url, width, name = config.appName }: QrArtProps) {
  const u = width / TILE_W
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={`QR widget: scan to open ${name}`} style={{ width, backgroundColor: '#ffffff', borderRadius: 90 * u, padding: TILE_PAD * u, paddingBottom: 60 * u, alignItems: 'center', gap: 40 * u }}>
      <BrandedMatrix url={url} size={TILE_QR * u} name={name} />
      <Line size={64 * u} room={TILE_QR * u} color={colors.deep}>{`Scan to open ${name}`}</Line>
    </View>
  )
}
