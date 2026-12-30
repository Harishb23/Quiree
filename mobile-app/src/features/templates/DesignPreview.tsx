import { FullScreen } from '@/components/ui/FullScreen'
import { ProfileViewer } from '@/profile/ProfileViewer'
import { StorefrontPage } from '@/storefront/Storefront'
import type { TemplateInfo } from '@/types/api'
import type { PublicBusiness } from '@/types/business'
import type { PreviewSource } from './useTemplateWorkspace'

/** A design at full size, exactly as visitors would see it. Nothing in it is counted or sent. */
export function DesignPreview({ template, source, business, onClose }: {
  /** Leave out to close. */
  template: Pick<TemplateInfo, 'key' | 'audience'> | null
  source: PreviewSource | null
  business?: PublicBusiness | null
  onClose: () => void
}) {
  const shop = template?.audience === 'Business' ? business : null
  return (
    <FullScreen open={!!template && !!(shop ?? source)} onClose={onClose}>
      {shop ? (
        <StorefrontPage preview business={{ ...shop, templateKey: template!.key }} onExit={onClose} />
      ) : (
        source && (
          <ProfileViewer
            preview
            onExit={onClose}
            profile={{
              slug: 'preview',
              fullName: source.fullName,
              photoUrl: source.photoUrl,
              permanentUrl: source.permanentUrl,
              allowViewerModeSelection: false,
              defaultModeId: source.mode.id,
              modes: [{ ...source.mode, templateKey: template?.key ?? source.mode.templateKey }],
            }}
          />
        )
      )}
    </FullScreen>
  )
}
