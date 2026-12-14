import { useRef, useState } from 'react'
import { Crown, Download, Lock } from 'lucide-react'
import { StyledQr } from '../business/qr/StyledQr'
import { svgToPng } from '../../lib/qrCard'
import { downloadBlob } from '../../lib/share'
import { FEATURES, hasFeature } from '../../lib/entitlements'
import type { Entitlements } from '../../types/api'
import { Button } from '../ui/Button'
import { TextField } from '../ui/Field'
import { CardHeader, GlassCard, Toggle } from '../ui/Surface'
import { UpgradeModal } from '../templates/UpgradeModal'
import styles from './PremiumQrDesigner.module.scss'

const PRESETS = [
  { fg: '#30243D', bg: '#FFFFFF' },
  { fg: '#0B0B0C', bg: '#F3E6C4' },
  { fg: '#0F1E3D', bg: '#EEF3FF' },
  { fg: '#0F766E', bg: '#ECFDF8' },
  { fg: '#E11D48', bg: '#FFF1F2' },
]

/**
 * Premium QR design (Pro): brand colours, your photo in the centre and a caption. It encodes exactly the same
 * permanent URL as the standard QR — only the look changes.
 */
export function PremiumQrDesigner({ url, photoUrl, slug, entitlements }: { url: string; photoUrl: string | null; slug: string; entitlements: Entitlements | null }) {
  const allowed = hasFeature(entitlements, FEATURES.premiumQr)
  const [fg, setFg] = useState('#30243D')
  const [bg, setBg] = useState('#FFFFFF')
  const [logo, setLogo] = useState(true)
  const [caption, setCaption] = useState('Scan to connect')
  const [upgrade, setUpgrade] = useState(false)
  const ref = useRef<SVGSVGElement>(null)

  return (
    <GlassCard>
      <CardHeader
        title={
          <span className={styles.title}>
            Premium QR design <Crown aria-hidden />
          </span>
        }
        subtitle="Your colours, your photo, your caption — same permanent link."
      />
      <div className={styles.layout}>
        <div className={[styles.preview, !allowed && styles.blur].filter(Boolean).join(' ')}>
          <StyledQr ref={ref} url={url} foregroundColor={fg} backgroundColor={bg} logoUrl={photoUrl} showLogo={logo && !!photoUrl} frameText={caption || null} />
        </div>
        <div className={styles.controls}>
          <div className={styles.presets} role="group" aria-label="Colour presets">
            {PRESETS.map((p) => (
              <button
                key={p.fg + p.bg}
                type="button"
                disabled={!allowed}
                aria-pressed={fg === p.fg && bg === p.bg}
                style={{ background: `linear-gradient(135deg, ${p.fg} 50%, ${p.bg} 50%)` }}
                onClick={() => (setFg(p.fg), setBg(p.bg))}
                aria-label={`Colours ${p.fg} on ${p.bg}`}
              />
            ))}
            <input type="color" value={fg} disabled={!allowed} onChange={(e) => setFg(e.target.value.toUpperCase())} aria-label="QR colour" />
          </div>
          <TextField label="Caption" value={caption} maxLength={40} disabled={!allowed} onChange={(e) => setCaption(e.target.value)} />
          {photoUrl && (
            <div className={styles.row}>
              <span>Show my photo in the centre</span>
              <Toggle label="Show photo" checked={logo} disabled={!allowed} onChange={setLogo} />
            </div>
          )}
          {allowed ? (
            <Button icon={<Download />} onClick={async () => ref.current && downloadBlob(await svgToPng(ref.current), `${slug}-qr-premium.png`)}>
              Download design
            </Button>
          ) : (
            <Button variant="premium" icon={<Lock />} onClick={() => setUpgrade(true)}>
              Unlock with Pro
            </Button>
          )}
        </div>
      </div>
      <UpgradeModal open={upgrade} onClose={() => setUpgrade(false)} tier="Pro" />
    </GlassCard>
  )
}
