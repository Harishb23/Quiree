import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Monitor, Smartphone } from 'lucide-react'
import { useSlidingPill } from '../../hooks/useSlidingPill'
import { DeviceFrame } from '../preview/DeviceFrame'
import styles from './Templates.module.scss'

export type PreviewDevice = 'mobile' | 'desktop'

const SIZES: Record<PreviewDevice, { width: number; height: number }> = {
  mobile: { width: 390, height: 780 },
  desktop: { width: 1280, height: 800 },
}

/**
 * True device rendering: the template is rendered inside an iframe of the device's real width (so its own media
 * queries apply) and scaled to fit the available space.
 */
export function TemplatePreviewSwitcher({
  children,
  device,
  onDeviceChange,
  title,
}: {
  children: ReactNode
  device: PreviewDevice
  onDeviceChange: (d: PreviewDevice) => void
  title: string
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const segments = useSlidingPill<HTMLDivElement>()
  const [available, setAvailable] = useState(800)
  useEffect(() => {
    const el = stageRef.current
    if (!el) return
    const update = () => setAvailable(el.clientWidth)
    update()
    if (typeof ResizeObserver === 'undefined') return
    const o = new ResizeObserver(update)
    o.observe(el)
    return () => o.disconnect()
  }, [])

  const size = SIZES[device]
  const chrome = device === 'mobile' ? 28 : 16
  const scale = Math.min(1, (available - chrome) / size.width)
  return (
    <div className={styles.switcher}>
      <div ref={segments} className={styles.segmented} role="tablist" aria-label="Preview device">
        <button type="button" role="tab" aria-selected={device === 'mobile'} className={device === 'mobile' ? styles.segOn : undefined} onClick={() => onDeviceChange('mobile')}>
          <Smartphone aria-hidden /> Mobile
        </button>
        <button type="button" role="tab" aria-selected={device === 'desktop'} className={device === 'desktop' ? styles.segOn : undefined} onClick={() => onDeviceChange('desktop')}>
          <Monitor aria-hidden /> Desktop
        </button>
      </div>
      <div ref={stageRef} className={styles.stage}>
        <div
          className={device === 'mobile' ? styles.phone : styles.browser}
          style={{ width: size.width * scale + chrome, height: size.height * scale + chrome + (device === 'desktop' ? 28 : 0) }}
        >
          {device === 'desktop' && (
            <div className={styles.browserBar} aria-hidden>
              <i />
              <i />
              <i />
            </div>
          )}
          <div style={{ width: size.width * scale, height: size.height * scale, overflow: 'hidden', borderRadius: device === 'mobile' ? 30 : 4 }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: size.width, height: size.height }}>
              <DeviceFrame key={device} width={size.width} height={size.height} title={`${title} — ${device} preview`}>
                {children}
              </DeviceFrame>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
