import { useRef, useState, type ChangeEvent } from 'react'
import { Crown, ImagePlus, Lock, Trash2 } from 'lucide-react'
import { modesApi } from '../../api/endpoints'
import { getErrorMessage } from '../../api/client'
import { FEATURES, hasFeature } from '../../lib/entitlements'
import { ACCEPTED_IMAGES, validateImageFile } from '../../lib/business'
import { assetUrl, safeUrl } from '../../lib/url'
import type { ButtonStyleKey, Entitlements, FontKey, ModeAppearance, SectionVisibilityKey } from '../../types/api'
import { Button } from '../ui/Button'
import { TextField } from '../ui/Field'
import { Toggle } from '../ui/Surface'
import { useToast } from '../ui/Toast'
import styles from './AppearanceEditor.module.scss'

export const FONT_OPTIONS: { value: FontKey; label: string; css: string }[] = [
  { value: 'inter', label: 'Inter', css: "'Inter', sans-serif" },
  { value: 'jakarta', label: 'Jakarta', css: "'Plus Jakarta Sans', sans-serif" },
  { value: 'playfair', label: 'Playfair', css: "'Playfair Display', serif" },
  { value: 'cormorant', label: 'Cormorant', css: "'Cormorant Garamond', serif" },
  { value: 'space-grotesk', label: 'Grotesk', css: "'Space Grotesk', sans-serif" },
  { value: 'mono', label: 'Mono', css: "'JetBrains Mono', monospace" },
]
const BUTTONS: { value: ButtonStyleKey; label: string }[] = [
  { value: 'rounded', label: 'Rounded' },
  { value: 'pill', label: 'Pill' },
  { value: 'square', label: 'Square' },
  { value: 'outline', label: 'Outline' },
]
export const SECTION_OPTIONS: { value: SectionVisibilityKey; label: string }[] = [
  { value: 'about', label: 'About / bio' },
  { value: 'contact', label: 'Contact buttons' },
  { value: 'social', label: 'Social links' },
  { value: 'skills', label: 'Skills' },
  { value: 'experience', label: 'Experience' },
  { value: 'education', label: 'Education' },
  { value: 'projects', label: 'Projects / portfolio' },
  { value: 'achievements', label: 'Achievements' },
  { value: 'certifications', label: 'Certifications' },
  { value: 'services', label: 'Services' },
  { value: 'custom', label: 'Custom sections & testimonials' },
  { value: 'video', label: 'Video' },
  { value: 'qr', label: 'QR on card' },
]
const SWATCHES = ['#6B3FA0', '#C9A24D', '#0F1E3D', '#0F766E', '#E11D48', '#2563EB', '#111111', '#FF4F1F']

/**
 * Customisation shared by every template (stored once per profile mode). Premium controls are visibly locked
 * for plans without them; the API validates again on save.
 */
export function AppearanceEditor({
  modeId,
  value,
  onChange,
  entitlements,
  onUpgrade,
  onSaved,
}: {
  modeId: string
  value: ModeAppearance
  onChange: (next: ModeAppearance) => void
  entitlements: Entitlements | null
  onUpgrade: () => void
  onSaved?: (saved: ModeAppearance) => void
}) {
  const toast = useToast()
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState<'cover' | 'background' | null>(null)
  const advanced = hasFeature(entitlements, FEATURES.advancedCustomization)
  const video = hasFeature(entitlements, FEATURES.videoProfile)
  const coverInput = useRef<HTMLInputElement>(null)
  const bgInput = useRef<HTMLInputElement>(null)
  const set = (patch: Partial<ModeAppearance>) => onChange({ ...value, ...patch })
  const hidden = new Set(value.hiddenSections ?? [])

  async function upload(kind: 'cover' | 'background', e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    const problem = validateImageFile(file)
    if (problem) return toast.error(problem)
    setUploading(kind)
    try {
      const { url } = await modesApi.uploadMedia(modeId, kind, file)
      set(kind === 'cover' ? { coverImageUrl: url } : { backgroundImageUrl: url })
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setUploading(null)
    }
  }

  async function save() {
    setSaving(true)
    try {
      const saved = await modesApi.updateAppearance(modeId, value)
      onSaved?.(saved.appearance ?? {})
      toast.success('Design saved. Visitors see it right away.')
    } catch (err) {
      toast.error(getErrorMessage(err))
    } finally {
      setSaving(false)
    }
  }

  const Locked = ({ children }: { children: string }) => (
    <button type="button" className={styles.locked} onClick={onUpgrade}>
      <Lock aria-hidden /> {children}
    </button>
  )

  return (
    <div className={styles.editor}>
      <section>
        <h3>Cover image</h3>
        <div className={styles.media}>
          {assetUrl(value.coverImageUrl) ? <img src={assetUrl(value.coverImageUrl)} alt="Cover" /> : <span className={styles.placeholder}>No cover yet</span>}
          <div className={styles.mediaActions}>
            <Button size="sm" variant="secondary" icon={<ImagePlus />} loading={uploading === 'cover'} onClick={() => coverInput.current?.click()}>
              Upload
            </Button>
            {value.coverImageUrl && <Button size="sm" variant="ghost" icon={<Trash2 />} onClick={() => set({ coverImageUrl: null })} aria-label="Remove cover" />}
          </div>
          <input ref={coverInput} type="file" accept={ACCEPTED_IMAGES} hidden onChange={(e) => void upload('cover', e)} />
        </div>
      </section>

      <section>
        <h3>
          Colours {!advanced && <Crown className={styles.crown} aria-label="Pro" />}
        </h3>
        {advanced ? (
          <div className={styles.colors}>
            {(['primaryColor', 'secondaryColor'] as const).map((k) => (
              <div key={k} className={styles.colorRow}>
                <span>{k === 'primaryColor' ? 'Primary' : 'Secondary'}</span>
                <div className={styles.swatches}>
                  {SWATCHES.map((c) => (
                    <button key={c} type="button" style={{ background: c }} aria-label={c} aria-pressed={value[k] === c} onClick={() => set({ [k]: c })} />
                  ))}
                  <input type="color" value={value[k] ?? '#6b3fa0'} onChange={(e) => set({ [k]: e.target.value.toUpperCase() })} aria-label={`Custom ${k}`} />
                  {value[k] && (
                    <button type="button" className={styles.reset} onClick={() => set({ [k]: null })}>
                      Reset
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Locked>Custom colours are a Pro feature</Locked>
        )}
      </section>

      <section>
        <h3>Font {!advanced && <Crown className={styles.crown} aria-label="Pro" />}</h3>
        <div className={styles.options}>
          <button type="button" aria-pressed={!value.fontFamily} onClick={() => set({ fontFamily: null })}>
            Template default
          </button>
          {FONT_OPTIONS.map((f) => (
            <button key={f.value} type="button" style={{ fontFamily: f.css }} aria-pressed={value.fontFamily === f.value} disabled={!advanced} onClick={() => set({ fontFamily: f.value })}>
              {f.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>Buttons {!advanced && <Crown className={styles.crown} aria-label="Pro" />}</h3>
        <div className={styles.options}>
          <button type="button" aria-pressed={!value.buttonStyle} onClick={() => set({ buttonStyle: null })}>
            Default
          </button>
          {BUTTONS.map((b) => (
            <button key={b.value} type="button" aria-pressed={value.buttonStyle === b.value} disabled={!advanced} onClick={() => set({ buttonStyle: b.value })}>
              {b.label}
            </button>
          ))}
        </div>
      </section>

      <section>
        <h3>Background image {!advanced && <Crown className={styles.crown} aria-label="Pro" />}</h3>
        {advanced ? (
          <div className={styles.mediaActions}>
            <Button size="sm" variant="secondary" icon={<ImagePlus />} loading={uploading === 'background'} onClick={() => bgInput.current?.click()}>
              {value.backgroundImageUrl ? 'Replace' : 'Upload'}
            </Button>
            {value.backgroundImageUrl && <Button size="sm" variant="ghost" icon={<Trash2 />} onClick={() => set({ backgroundImageUrl: null })} aria-label="Remove background" />}
            <input ref={bgInput} type="file" accept={ACCEPTED_IMAGES} hidden onChange={(e) => void upload('background', e)} />
          </div>
        ) : (
          <Locked>Background images are a Pro feature</Locked>
        )}
      </section>

      <section>
        <h3>Video introduction {!video && <Crown className={styles.crown} aria-label="Pro" />}</h3>
        {video ? (
          <TextField
            label="YouTube or Vimeo link"
            value={value.videoUrl ?? ''}
            onChange={(e) => set({ videoUrl: e.target.value || null })}
            error={value.videoUrl && !safeUrl(value.videoUrl) ? 'Enter a full link starting with https://' : undefined}
            placeholder="https://youtu.be/…"
          />
        ) : (
          <Locked>Video profiles are a Pro feature</Locked>
        )}
      </section>

      <section>
        <h3>Sections shown to visitors</h3>
        <ul className={styles.sections}>
          {SECTION_OPTIONS.map((s) => (
            <li key={s.value}>
              <span>{s.label}</span>
              <Toggle
                label={`Show ${s.label}`}
                checked={!hidden.has(s.value)}
                onChange={(on) => set({ hiddenSections: on ? [...hidden].filter((h) => h !== s.value) : [...hidden, s.value] })}
              />
            </li>
          ))}
        </ul>
        <p className={styles.hint}>Empty sections are hidden automatically. Profile photo, contact details and social links are edited in My Profile and the profile mode editor.</p>
      </section>

      <div className={styles.saveBar}>
        <Button onClick={() => void save()} loading={saving} fullWidth>
          Save design
        </Button>
      </div>
    </div>
  )
}
