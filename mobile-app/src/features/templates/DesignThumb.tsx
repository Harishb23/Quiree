import { memo, useEffect, useMemo, useState } from 'react'
import { View } from 'react-native'
import { Image } from 'expo-image'
import { Img } from '@/components/ui/Avatar'
import { barThemeFor, ProfileDesign } from '@/profile/registry'
import { Scaled } from '@/profile/Scaled'
import { StorefrontStill } from '@/storefront/Storefront'
import { colors } from '@/theme'
import { coverLook, designPictures } from '@/web/designs'
import { isWebDesign } from '@/web/drawnInApp'
import { DesignCover } from '@/web/WebStill'
import type { PublicMode, TemplateInfo } from '@/types/api'
import type { PublicBusiness } from '@/types/business'
import type { PreviewSource } from './useTemplateWorkspace'

type Design = Pick<TemplateInfo, 'key' | 'audience' | 'previewImageUrl'>

/** Only the top of the page shows in a thumbnail, so long lists are cut short to keep it quick. */
export function shorten(mode: PublicMode): PublicMode {
  return {
    ...mode,
    skills: mode.skills.slice(0, 12),
    workExperiences: mode.workExperiences.slice(0, 1),
    educations: mode.educations.slice(0, 1),
    projects: mode.projects.slice(0, 2),
    achievements: mode.achievements.slice(0, 1),
    certifications: mode.certifications.slice(0, 1),
    services: mode.services.slice(0, 2),
    customSections: mode.customSections.slice(0, 1),
  }
}

/**
 * Small picture of a design with the viewer's own details in it (or the picture an admin uploaded). `delay` staggers
 * drawing so a gallery opens at once and fills in.
 */
export const DesignThumb = memo(function DesignThumb({ template, source, business, width, height, delay = 0, own = false }: {
  template: Design
  source: PreviewSource
  business: PublicBusiness | null
  width: number
  height: number
  delay?: number
  /** Always with these details, never with the picture of the design. */
  own?: boolean
}) {
  const [ready, setReady] = useState(delay === 0)
  useEffect(() => {
    if (ready) return
    const timer = setTimeout(() => setReady(true), delay)
    return () => clearTimeout(timer)
  }, [ready, delay])
  const mode = useMemo(() => shorten(source.mode), [source.mode])
  const shop = useMemo(() => (business ? { ...business, templateKey: template.key, gallery: business.gallery.slice(0, 3), reviews: [] } : null), [business, template.key])

  if (template.previewImageUrl && !own) return <Img src={template.previewImageUrl} contentFit="cover" contentPosition="top" style={{ width, height }} />
  if (!ready) return <View style={{ width, height, backgroundColor: colors.soft }} />
  if (isWebDesign(template.key)) {
    const picture = own ? undefined : designPictures[template.key]
    if (picture) return <Image source={picture} contentFit="cover" contentPosition="top" transition={160} style={{ width, height, backgroundColor: coverLook(template.key).page }} />
    return (
      <Scaled width={width} height={height} color={coverLook(template.key).page}>
        {shop ? <DesignCover design={template.key} name={shop.name} line={shop.categoryName} photoUrl={shop.logoUrl} /> : <DesignCover design={template.key} name={source.fullName} line={mode.designation} photoUrl={source.photoUrl} />}
      </Scaled>
    )
  }
  if (template.audience === 'Business')
    return (
      <Scaled width={width} height={height}>
        {shop && <StorefrontStill business={shop} />}
      </Scaled>
    )
  return (
    <Scaled width={width} height={height} color={barThemeFor(template.key).page}>
      <ProfileDesign fullName={source.fullName} photoUrl={source.photoUrl} permanentUrl={source.permanentUrl} mode={mode} templateKey={template.key} still />
    </Scaled>
  )
})
