import { useEffect, useState } from 'react'
import * as Font from 'expo-font'
import { PlusJakartaSans_400Regular } from '@expo-google-fonts/plus-jakarta-sans/400Regular'
import { PlusJakartaSans_600SemiBold } from '@expo-google-fonts/plus-jakarta-sans/600SemiBold'
import { PlusJakartaSans_800ExtraBold } from '@expo-google-fonts/plus-jakarta-sans/800ExtraBold'
import { SpaceGrotesk_400Regular } from '@expo-google-fonts/space-grotesk/400Regular'
import { SpaceGrotesk_600SemiBold } from '@expo-google-fonts/space-grotesk/600SemiBold'
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold'
import { JetBrainsMono_400Regular } from '@expo-google-fonts/jetbrains-mono/400Regular'
import { JetBrainsMono_600SemiBold } from '@expo-google-fonts/jetbrains-mono/600SemiBold'
import { JetBrainsMono_700Bold } from '@expo-google-fonts/jetbrains-mono/700Bold'
import { PlayfairDisplay_400Regular } from '@expo-google-fonts/playfair-display/400Regular'
import { CormorantGaramond_500Medium } from '@expo-google-fonts/cormorant-garamond/500Medium'
import type { FontKey } from '@/types/api'

export type Weight = 400 | 500 | 600 | 700 | 800

const INTER: Record<Weight, string> = {
  400: 'Inter_400Regular',
  500: 'Inter_500Medium',
  600: 'Inter_600SemiBold',
  700: 'Inter_700Bold',
  800: 'Inter_800ExtraBold',
}

const FAMILIES: Record<FontKey, Record<Weight, string>> = {
  inter: INTER,
  jakarta: spread('PlusJakartaSans_400Regular', 'PlusJakartaSans_600SemiBold', 'PlusJakartaSans_800ExtraBold'),
  playfair: { ...spread('PlayfairDisplay_400Regular', 'PlayfairDisplay_600SemiBold', 'PlayfairDisplay_700Bold') },
  cormorant: spread('CormorantGaramond_500Medium', 'CormorantGaramond_600SemiBold', 'CormorantGaramond_600SemiBold'),
  'space-grotesk': spread('SpaceGrotesk_400Regular', 'SpaceGrotesk_600SemiBold', 'SpaceGrotesk_700Bold'),
  mono: spread('JetBrainsMono_400Regular', 'JetBrainsMono_600SemiBold', 'JetBrainsMono_700Bold'),
}

function spread(regular: string, semibold: string, bold: string): Record<Weight, string> {
  return { 400: regular, 500: regular, 600: semibold, 700: bold, 800: bold }
}

/** Fonts beyond the app's own; loaded the first time a design uses them. */
const EXTRA: Partial<Record<FontKey, Record<string, Font.FontSource>>> = {
  jakarta: { PlusJakartaSans_400Regular, PlusJakartaSans_600SemiBold, PlusJakartaSans_800ExtraBold },
  playfair: { PlayfairDisplay_400Regular },
  cormorant: { CormorantGaramond_500Medium },
  'space-grotesk': { SpaceGrotesk_400Regular, SpaceGrotesk_600SemiBold, SpaceGrotesk_700Bold },
  mono: { JetBrainsMono_400Regular, JetBrainsMono_600SemiBold, JetBrainsMono_700Bold },
}

const ready = new Set<FontKey>(['inter'])

export type FontPicker = (family: FontKey, weight?: Weight) => string

/** Returns a font-name picker; text shows in Inter until a design's own font has loaded. */
export function useDesignFonts(families: FontKey[]): FontPicker {
  const [, refresh] = useState(0)
  const wanted = [...new Set(families)].sort().join(',')
  useEffect(() => {
    let cancelled = false
    for (const family of wanted.split(',') as FontKey[]) {
      if (ready.has(family)) continue
      Font.loadAsync(EXTRA[family] ?? {})
        .then(() => {
          ready.add(family)
          if (!cancelled) refresh((n) => n + 1)
        })
        .catch(() => {})
    }
    return () => {
      cancelled = true
    }
  }, [wanted])
  return (family, weight = 400) => (ready.has(family) ? FAMILIES[family] : INTER)[weight]
}
