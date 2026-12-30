import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import { FadeInUp, FadeOutUp, LinearTransition } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Button } from '@/components/ui/Button'
import { ListRow } from '@/components/ui/Card'
import { Check, CircleAlert, CircleCheck, Info, type LucideIcon } from '@/components/ui/icons'
import { MotionView } from '@/components/ui/MotionView'
import { PortalProvider } from '@/components/ui/Portal'
import { Press } from '@/components/ui/Press'
import { Sheet } from '@/components/ui/Sheet'
import { Text } from '@/components/ui/Text'
import { haptics } from '@/lib/haptics'
import { colors, radius, shadow } from '@/theme'

type ToastTone = 'success' | 'error' | 'info'

export interface ConfirmOptions {
  title: string
  message?: string
  confirmLabel?: string
  cancelLabel?: string
  danger?: boolean
}

export interface Choice<T extends string> {
  value: T
  label: string
  hint?: string
  icon?: LucideIcon
  danger?: boolean
  selected?: boolean
}

interface UiValue {
  toast: Record<ToastTone, (message: string) => void>
  /** Asks a yes/no question; resolves true when confirmed. */
  confirm: (options: ConfirmOptions) => Promise<boolean>
  /** Shows a short menu; resolves the picked value, or null when closed. */
  choose: <T extends string>(options: { title: string; subtitle?: string; choices: Choice<T>[] }) => Promise<T | null>
}

const UiContext = createContext<UiValue | null>(null)

const TOAST: Record<ToastTone, { icon: LucideIcon; color: string }> = {
  success: { icon: CircleCheck, color: '#7be0ac' },
  error: { icon: CircleAlert, color: '#ffb0b3' },
  info: { icon: Info, color: '#d9c6f3' },
}

/**
 * Toasts, confirmations and short menus, available from every screen and from inside open sheets. Toasts are drawn
 * last so they stay visible above everything else.
 */
export function UiProvider({ children }: { children: ReactNode }) {
  const insets = useSafeAreaInsets()
  const [toasts, setToasts] = useState<{ id: number; tone: ToastTone; message: string }[]>([])
  const [question, setQuestion] = useState<ConfirmOptions | null>(null)
  const [menu, setMenu] = useState<{ title: string; subtitle?: string; choices: Choice<string>[] } | null>(null)
  const answer = useRef<((ok: boolean) => void) | null>(null)
  const pick = useRef<((value: string | null) => void) | null>(null)
  const nextId = useRef(1)
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())

  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((t) => t.id !== id)), [])

  const show = useCallback(
    (tone: ToastTone, message: string) => {
      const id = nextId.current++
      if (tone === 'success') haptics.success()
      if (tone === 'error') haptics.error()
      setToasts((list) => [...list.slice(-2), { id, tone, message }])
      const timer = setTimeout(() => {
        timers.current.delete(timer)
        dismiss(id)
      }, tone === 'error' ? 5000 : 3200)
      timers.current.add(timer)
    },
    [dismiss],
  )

  const value = useMemo<UiValue>(
    () => ({
      toast: {
        success: (m) => show('success', m),
        error: (m) => show('error', m),
        info: (m) => show('info', m),
      },
      confirm: (options) =>
        new Promise((resolve) => {
          answer.current?.(false)
          answer.current = resolve
          setQuestion(options)
        }),
      choose: (options) =>
        new Promise((resolve) => {
          pick.current?.(null)
          pick.current = resolve as (value: string | null) => void
          setMenu(options)
        }),
    }),
    [show],
  )

  const settle = (ok: boolean) => {
    answer.current?.(ok)
    answer.current = null
    setQuestion(null)
  }
  const select = (v: string | null) => {
    pick.current?.(v)
    pick.current = null
    setMenu(null)
  }

  return (
    <UiContext.Provider value={value}>
      <PortalProvider>
        {children}
        <Sheet
          open={!!question}
          onClose={() => settle(false)}
          passing
          title={question?.title}
          footer={
            <>
              <Button variant="outline" style={{ flex: 1 }} onPress={() => settle(false)}>
                {question?.cancelLabel ?? 'Cancel'}
              </Button>
              <Button variant={question?.danger ? 'danger' : 'primary'} style={{ flex: 1 }} onPress={() => settle(true)}>
                {question?.confirmLabel ?? 'Confirm'}
              </Button>
            </>
          }
        >
          {question?.message ? <Text variant="body" color={colors.textMuted}>{question.message}</Text> : <View />}
        </Sheet>
        <Sheet open={!!menu} onClose={() => select(null)} passing title={menu?.title} subtitle={menu?.subtitle}>
          <View>
            {menu?.choices.map((c, i) => (
              <ListRow
                key={c.value}
                icon={c.icon}
                title={c.label}
                subtitle={c.hint}
                danger={c.danger}
                last={i === menu.choices.length - 1}
                onPress={() => select(c.value)}
                right={c.selected ? <Check size={18} color={colors.purple} /> : <View />}
              />
            ))}
          </View>
        </Sheet>
      </PortalProvider>
      <View pointerEvents="box-none" style={[styles.toasts, { top: insets.top + 10 }]}>
        {toasts.map((t) => {
          const look = TOAST[t.tone]
          return (
            <MotionView key={t.id} entering={FadeInUp.duration(220)} exiting={FadeOutUp.duration(180)} layout={LinearTransition.duration(180)} style={styles.toastWidth}>
              <Press onPress={() => dismiss(t.id)} accessibilityRole="alert" accessibilityLabel={t.message} accessibilityLiveRegion="polite" style={styles.toast}>
                <look.icon size={19} color={look.color} />
                <Text variant="label" color={colors.white} style={{ flex: 1 }}>
                  {t.message}
                </Text>
              </Press>
            </MotionView>
          )
        })}
      </View>
    </UiContext.Provider>
  )
}

export function useUi(): UiValue {
  const ctx = useContext(UiContext)
  if (!ctx) throw new Error('useUi must be used inside <UiProvider>')
  return ctx
}

const styles = StyleSheet.create({
  toasts: { position: 'absolute', left: 14, right: 14, gap: 8, alignItems: 'center' },
  // On the outer view: a width in % only works when the parent's own width is known.
  toastWidth: { width: '100%', maxWidth: 460 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 15,
    paddingVertical: 13,
    borderRadius: radius.md,
    backgroundColor: '#34204a',
    ...shadow.lg,
  },
})
