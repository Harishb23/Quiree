import { createContext, useContext, useEffect, useRef, type ComponentRef, type RefObject } from 'react'
import { Keyboard, type ScrollView, type View } from 'react-native'

type Area = RefObject<ComponentRef<typeof ScrollView> | null>
type Field = RefObject<ComponentRef<typeof View> | null>

/** The scrolling part of the page or sheet that a field sits in. */
export const ScrollAreaContext = createContext<Area | null>(null)

/** How much of that part a pinned preview hides at the top. */
export const CoveredTopContext = createContext(0)

/** Messages on screen right now: under a field, or about the whole form (`general`). */
const spots = new Set<{ field: Field; area: Area; general: boolean; covered: number }>()
let timer: ReturnType<typeof setTimeout> | undefined
let wantedUntil = 0

/** Attach the returned ref to whatever shows the message, so that `showFirstProblem` can find it while something is `wrong`. */
export function useProblemSpot(wrong: boolean, general = false): Field {
  const field = useRef<ComponentRef<typeof View>>(null)
  const area = useContext(ScrollAreaContext)
  const covered = useContext(CoveredTopContext)
  useEffect(() => {
    if (!wrong || !area) return
    const spot = { field, area, general, covered }
    spots.add(spot)
    // A form with several sections opens the right one first, so its fields can turn up a moment later.
    if (Date.now() < wantedUntil) schedule()
    return () => {
      spots.delete(spot)
    }
  }, [wrong, area, general, covered])
  return field
}

/** After a failed save: scrolls to the first field with a message, or to the message about the whole form. */
export function showFirstProblem() {
  Keyboard.dismiss()
  wantedUntil = Date.now() + 1000
  schedule()
}

function schedule() {
  clearTimeout(timer)
  timer = setTimeout(() => void bringIntoView(), 120)
}

type Measurable = Pick<ComponentRef<typeof View>, 'measureInWindow'>
const place = (view: Measurable) => new Promise<{ y: number; height: number }>((done) => view.measureInWindow((_x, y, _width, height) => done({ y, height })))

async function bringIntoView() {
  const { area, covered = 0 } = [...spots].at(-1) ?? {}
  const scroll = area?.current
  const inner = scroll?.getInnerViewRef() as Measurable | null | undefined
  const here = [...spots].filter((s) => s.area === area)
  // A field says best what has to change, so it goes first.
  const wanted = here.some((s) => !s.general) ? here.filter((s) => !s.general) : here
  const fields = wanted.flatMap((s) => (s.field.current ? [s.field.current] : []))
  if (!scroll || !inner || !fields.length) return
  const [view, content, tops] = await Promise.all([place(scroll as unknown as Measurable), place(inner), Promise.all(fields.map(place))])
  const first = Math.min(...tops.map((t) => t.y))
  const top = view.y + covered
  const seen = first >= top && first < top + (view.height - covered) / 2
  if (!seen) scroll.scrollTo({ y: Math.max(0, Math.min(first - content.y - covered - 14, content.height - view.height)), animated: true })
}
