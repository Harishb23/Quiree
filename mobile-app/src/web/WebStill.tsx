import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { Avatar } from '@/components/ui/Avatar'
import { Text } from '@/components/ui/Text'
import { coverLook } from './designs'
import type { PageRequest } from './pageScript'
import { WebPage } from './WebPage'

/** A page loads this long after the last change, not with every letter typed. */
const PAUSE_MS = 900
const FIRST_HEIGHT = 820
/** More than this of a page is not looked at in a small preview, and it would take a lot of memory. */
const MOST_HEIGHT = 2400

/** Name and photo in the colours of a design the app can't draw itself. Laid out 390 wide, like the other small pictures. */
export function DesignCover({ design, name, line, photoUrl, color }: { design: string; name: string; line?: string | null; photoUrl?: string | null; color?: string | null }) {
  const look = coverLook(design)
  return (
    <View style={[styles.cover, { backgroundColor: look.page }]}>
      <View style={[styles.ring, { borderColor: color ?? look.accent }]}>
        <Avatar name={name} src={photoUrl} size={156} />
      </View>
      <Text variant="h1" align="center" color={look.text} size={36} allowFontScaling={false}>
        {name}
      </Text>
      {!!line && (
        <Text align="center" color={look.text} size={19} allowFontScaling={false}>
          {line}
        </Text>
      )}
      <View style={[styles.line, { backgroundColor: color ?? look.accent }]} />
    </View>
  )
}

/** The real page, small and without its opening, on top of the cover that is seen until it is there. */
export function WebStill({ request, cover }: { request: PageRequest; cover: ReactNode }) {
  const wanted = JSON.stringify(request)
  const [asked, setAsked] = useState<string | null>(null)
  const [ready, setReady] = useState<string | null>(null)
  const [height, setHeight] = useState(FIRST_HEIGHT)
  useEffect(() => {
    const timer = setTimeout(() => setAsked(wanted), PAUSE_MS)
    return () => clearTimeout(timer)
  }, [wanted])
  const shown = useMemo(() => (asked ? (JSON.parse(asked) as PageRequest) : null), [asked])
  const [failed, setFailed] = useState(false)
  return (
    <View style={{ minHeight: ready ? height : FIRST_HEIGHT }}>
      {cover}
      {shown && !failed && (
        <View style={[StyleSheet.absoluteFill, { opacity: ready === asked ? 1 : 0 }]}>
          <WebPage
            style={{ height }}
            request={shown}
            onFail={() => setFailed(true)}
            onMessage={(m) => {
              if (m.t === 'ready') setReady(asked)
              if (m.t === 'height') setHeight(Math.max(FIRST_HEIGHT, Math.min(MOST_HEIGHT, Math.ceil(m.height))))
            }}
          />
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  cover: { minHeight: FIRST_HEIGHT, alignItems: 'center', gap: 16, paddingTop: 96, paddingHorizontal: 30 },
  ring: { padding: 7, borderWidth: 4, borderRadius: 999, marginBottom: 14 },
  line: { width: 96, height: 5, borderRadius: 5, marginTop: 10 },
})
