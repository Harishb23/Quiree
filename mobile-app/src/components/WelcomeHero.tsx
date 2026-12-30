import type { ReactNode } from 'react'
import { StyleSheet, useWindowDimensions, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import { Button } from '@/components/ui/Button'
import { Float } from '@/components/ui/Float'
import { ArrowRight } from '@/components/ui/icons'
import { Text } from '@/components/ui/Text'
import { colors, gradients, radius, shadow } from '@/theme'

/** Greets someone who has nothing yet: two floating phones with what it is going to be, and one button to start. */
export function WelcomeHero({ picture, title, text, button, onPress }: { picture: (index: 0 | 1, width: number, height: number) => ReactNode; title: string; text: string; button: string; onPress: () => void }) {
  const { width } = useWindowDimensions()
  const phone = Math.min(118, width * 0.29)
  return (
    <LinearGradient colors={gradients.night} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.hero}>
      <View style={{ flexDirection: 'row', justifyContent: 'center', height: phone * 1.5 }}>
        {([0, 1] as const).map((i) => (
          <Float key={i} distance={6} duration={2800 + i * 500} delay={i * 250} style={{ marginLeft: i ? -16 : 0, marginTop: i ? 14 : 0, transform: [{ rotate: i ? '6deg' : '-6deg' }] }}>
            <View style={styles.phone}>{picture(i, phone, phone * 1.6)}</View>
          </Float>
        ))}
      </View>
      <View style={styles.words}>
        <Text variant="h1" align="center" color={colors.white}>
          {title}
        </Text>
        <Text variant="small" align="center" color="#dccff0">
          {text}
        </Text>
        <Button size="lg" full variant="premium" iconRight={ArrowRight} onPress={onPress}>
          {button}
        </Button>
      </View>
    </LinearGradient>
  )
}

const styles = StyleSheet.create({
  hero: { borderRadius: radius.xl, paddingTop: 22, overflow: 'hidden', ...shadow.lg },
  phone: { borderRadius: 16, borderWidth: 3, borderColor: '#1d1030', overflow: 'hidden', backgroundColor: colors.white },
  // The phones sink into the dark part.
  words: { gap: 10, padding: 18, paddingTop: 54, marginTop: -40, backgroundImage: 'linear-gradient(180deg, rgba(45, 21, 73, 0) 0px, #2d1549 50px)' },
})
