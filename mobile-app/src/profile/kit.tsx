import { createContext, useContext, useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react'
import { Platform, StyleSheet, Text as RNText, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native'
import { Image } from 'expo-image'
import QRCode from 'qrcode'
import Svg, { Path, Rect } from 'react-native-svg'
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withTiming, Easing, type SharedValue } from 'react-native-reanimated'
import { BrandIcon } from '@/components/ui/BrandIcon'
import { CirclePlay, Globe, Mail, MapPin, MessageCircle, Phone, type LucideIcon } from '@/components/ui/icons'
import { Press } from '@/components/ui/Press'
import { useLargeText } from '@/hooks/useLargeText'
import { openUrl } from '@/lib/share'
import type { SocialPlatform } from '@/types/api'
import type { ProfileView, QuickAction, QuickActionKey } from './view'
import { EmbedFrame } from './EmbedFrame'

// ---------- Links ----------

export interface LinkMeta {
  social?: SocialPlatform
  action?: QuickActionKey
}

/** Opens a link from a profile. The public viewer swaps this for a version that also counts the tap. */
const LinkContext = createContext<(href: string, meta?: LinkMeta) => void>((href) => void openUrl(href))
export const LinkProvider = LinkContext.Provider
export const useOpenLink = () => useContext(LinkContext)

/** Tappable area that opens a link; a plain box when there is no link. */
export function Tap({ href, meta, label, style, children }: { href?: string | null; meta?: LinkMeta; label?: string; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const open = useOpenLink()
  if (!href) return <View style={style}>{children}</View>
  return (
    <Press accessibilityRole="link" accessibilityLabel={label} onPress={() => open(href, meta)} style={style}>
      {children}
    </Press>
  )
}

// ---------- Text ----------

/**
 * Design text: font, size, colour, line-height ratio, letter spacing, uppercase, alignment. `max` is how far it follows
 * the phone's text size; 1 keeps single words in narrow tiles whole.
 */
export function T({
  f,
  s = 15,
  c,
  lh = 1.4,
  ls,
  up,
  a,
  n,
  max = 1.3,
  style,
  children,
  heading,
}: {
  f: string
  s?: number
  c: string
  lh?: number
  ls?: number
  up?: boolean
  a?: TextStyle['textAlign']
  n?: number
  max?: number
  style?: StyleProp<TextStyle>
  children?: ReactNode
  heading?: boolean
}) {
  const large = useLargeText()
  return (
    <RNText
      numberOfLines={n}
      maxFontSizeMultiplier={max}
      accessibilityRole={heading ? 'header' : undefined}
      style={[
        { fontFamily: f, fontSize: s, lineHeight: Math.round(s * lh), color: c },
        ls != null && { letterSpacing: ls },
        up && { textTransform: 'uppercase' },
        a && { textAlign: a },
        style,
        lh < 1.3 && large && { lineHeight: undefined },
      ]}
    >
      {children}
    </RNText>
  )
}

// ---------- Pictures ----------

/** Fills its parent with a picture (cover or background). */
export function Fill({ uri, opacity = 1 }: { uri: string; opacity?: number }) {
  return <Image source={{ uri }} style={[StyleSheet.absoluteFill, { opacity }]} contentFit="cover" transition={200} />
}

/** Profile photo, or the person's initials. */
export function Portrait({ v, size, height, radius, bg, fg, border, font, textSize, style }: {
  v: ProfileView
  size: number
  height?: number
  radius: number
  bg: string
  fg: string
  border?: { width: number; color: string }
  font?: string
  textSize?: number
  style?: StyleProp<ViewStyle>
}) {
  const [failed, setFailed] = useState(false)
  const inner = Math.max(0, radius - (border?.width ?? 0))
  return (
    <View
      accessible
      accessibilityLabel={v.fullName}
      style={[
        { width: size, height: height ?? size, borderRadius: radius, backgroundColor: border?.color ?? bg, padding: border?.width ?? 0 },
        style,
      ]}
    >
      {v.photo && !failed ? (
        <Image source={{ uri: v.photo }} style={{ flex: 1, borderRadius: inner }} contentFit="cover" transition={200} onError={() => setFailed(true)} />
      ) : (
        <View style={{ flex: 1, borderRadius: inner, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}>
          <T f={font ?? v.font(700)} s={textSize ?? size * 0.32} c={fg} ls={1}>
            {v.initials || '?'}
          </T>
        </View>
      )}
    </View>
  )
}

const ACTION_ICONS: Record<QuickActionKey, LucideIcon> = { call: Phone, whatsapp: MessageCircle, email: Mail, website: Globe, map: MapPin }

export function ActionIcon({ kind, size = 18, color }: { kind: QuickActionKey; size?: number; color: string }) {
  const Icon = ACTION_ICONS[kind]
  return <Icon size={size} color={color} strokeWidth={2} />
}

/** One contact link; the caller decides how it looks. */
export function ActionTap({ action, style, children }: { action: QuickAction; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  return (
    <Tap href={action.href} meta={{ action: action.key }} label={action.label} style={style}>
      {children}
    </Tap>
  )
}

/** Row of icon links to the person's social profiles. */
export function Socials({ v, color, item, style, size = 18 }: { v: ProfileView; color: string; item: ViewStyle; style?: StyleProp<ViewStyle>; size?: number }) {
  if (!v.show('social') || !v.data.socialLinks.length) return null
  return (
    <View style={[styles.socials, style]}>
      {v.data.socialLinks.map((l) => (
        <Tap key={l.platform} href={l.href} meta={{ social: l.platform }} label={l.label} style={[styles.center, item]}>
          <BrandIcon platform={l.platform} size={size} color={color} />
        </Tap>
      ))}
    </View>
  )
}

/** Video introduction: an embedded player for YouTube and Vimeo, otherwise a link. */
export function VideoBlock({ v, color, style, title = 'Video introduction' }: { v: ProfileView; color: string; style?: StyleProp<ViewStyle>; title?: string }) {
  if (!v.video) return null
  if (v.videoEmbed && !v.still)
    return (
      <View style={[{ width: '100%', aspectRatio: 16 / 9, overflow: 'hidden', backgroundColor: '#000' }, style]}>
        <EmbedFrame uri={v.videoEmbed} title={title} />
      </View>
    )
  return (
    <Tap href={v.video} label={title} style={[{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16 }, style]}>
      <CirclePlay size={22} color={color} />
      <T f={v.font(600)} s={15} c={color}>
        {title}
      </T>
    </Tap>
  )
}

/** Small QR of the permanent link, drawn on the phone. */
export function QrMark({ value, size, color = '#111111', background = '#ffffff' }: { value: string; size: number; color?: string; background?: string }) {
  const drawn = useMemo(() => {
    try {
      const { modules } = QRCode.create(value, { errorCorrectionLevel: 'M' })
      let d = ''
      for (let y = 0; y < modules.size; y++) for (let x = 0; x < modules.size; x++) if (modules.get(y, x)) d += `M${x + 1} ${y + 1}h1v1h-1z`
      return { d, n: modules.size + 2 }
    } catch {
      return null
    }
  }, [value])
  if (!drawn) return null
  return (
    <View accessible accessibilityLabel="QR code for this profile">
      <Svg width={size} height={size} viewBox={`0 0 ${drawn.n} ${drawn.n}`}>
        <Rect width={drawn.n} height={drawn.n} fill={background} />
        <Path d={drawn.d} fill={color} />
      </Svg>
    </View>
  )
}

// ---------- Reveal on scroll ----------

export interface ScrollInfo {
  y: SharedValue<number>
  /** Where the visible area ends, measured from the top of the screen. */
  viewport: SharedValue<number>
}

export const ScrollInfoContext = createContext<ScrollInfo | null>(null)

/** Fades content in as it scrolls into view. Shown straight away in previews and for reduced motion. */
export function Reveal({ v, children, style }: { v: ProfileView; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const scroll = useContext(ScrollInfoContext)
  const calm = useReducedMotion()
  if (!scroll || calm || v.still) return <View style={style}>{children}</View>
  return (
    <RevealBox scroll={scroll} style={style}>
      {children}
    </RevealBox>
  )
}

function RevealBox({ scroll, children, style }: { scroll: ScrollInfo; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const box = useRef<ComponentRef<typeof View>>(null)
  /** Position inside the scrolled page; -1 until measured. */
  const top = useSharedValue(-1)
  const [measured, setMeasured] = useState(false)
  const [gaveUp, setGaveUp] = useState(false)

  // Never leave content hidden if the phone can't tell us where it is.
  useEffect(() => {
    if (measured) return
    const t = setTimeout(() => setGaveUp(true), 1200)
    return () => clearTimeout(t)
  }, [measured])

  const animated = useAnimatedStyle(() => {
    const visible = gaveUp || (top.value >= 0 && scroll.y.value + scroll.viewport.value * 0.94 > top.value)
    const config = { duration: 620, easing: Easing.bezier(0.22, 1, 0.36, 1) }
    return { opacity: withTiming(visible ? 1 : 0, config), transform: [{ translateY: withTiming(visible ? 0 : 20, config) }] }
  }, [gaveUp])

  return (
    <View
      ref={box}
      style={style}
      onLayout={() =>
        box.current?.measureInWindow((_x, y) => {
          if (!Number.isFinite(y)) return
          top.set(Math.max(0, y + scroll.y.get()))
          setMeasured(true)
        })
      }
    >
      <Animated.View style={animated}>{children}</Animated.View>
    </View>
  )
}

/** Hard offset shadow used by the playful designs. */
export const hardShadow = (x: number, color: string): ViewStyle => ({ boxShadow: `${x}px ${x}px 0 ${color}` })

export const isWeb = Platform.OS === 'web'

const styles = StyleSheet.create({
  socials: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  center: { alignItems: 'center', justifyContent: 'center' },
})
