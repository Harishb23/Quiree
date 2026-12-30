import { useEffect, useMemo, useState } from 'react'
import { Smartphone } from 'lucide-react'
import { businessManifest, useInstallPrompt, usePublicProfilePwa } from '../../lib/pwa'
import { useToast } from '../ui/Toast'
import { InstallHelpModal } from './InstallHelpModal'
import styles from './AddToHome.module.scss'

/** "Add to Home" on a business page, above every design. Shrinks to its icon once the visitor reads on. */
export function AddToHome({ name, path }: { name: string; path: string }) {
  const toast = useToast()
  const { support, promptInstall } = useInstallPrompt()
  const [help, setHelp] = useState(false)
  const [small, setSmall] = useState(false)

  const [manifest, setManifest] = useState<string | null>(null)
  const text = useMemo(() => businessManifest(name, path), [name, path])
  useEffect(() => {
    if (!URL.createObjectURL) return
    const url = URL.createObjectURL(new Blob([text], { type: 'application/manifest+json' }))
    setManifest(url)
    return () => URL.revokeObjectURL(url)
  }, [text])
  usePublicProfilePwa(manifest, name)

  useEffect(() => {
    const onScroll = () => setSmall(window.scrollY > 160)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  async function add() {
    if (support !== 'prompt') return setHelp(true)
    if ((await promptInstall()) === 'accepted') toast.success('Added to your home screen.')
  }

  if (support === 'installed') return null
  return (
    <>
      <button type="button" className={[styles.pill, small && styles.small].filter(Boolean).join(' ')} onClick={add} aria-label="Add to Home Screen">
        <Smartphone aria-hidden />
        <span>Add to Home</span>
      </button>
      <InstallHelpModal open={help} onClose={() => setHelp(false)} link={window.location.origin + path} />
    </>
  )
}
