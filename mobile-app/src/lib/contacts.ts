import { Platform } from 'react-native'
import { Contact } from 'expo-contacts'
import { publicApi } from '@/api/endpoints'
import { download, shareFile } from '@/lib/files'
import { safeUrl } from '@/lib/url'
import type { PublicMode, PublicProfile } from '@/types/api'

/**
 * Opens the phone's own "new contact" form, filled in. The viewer reviews it and taps save, so the app never
 * needs access to their contacts. Returns true when the contact was saved (Android can't always tell).
 */
export async function saveContact(profile: PublicProfile, mode: PublicMode): Promise<boolean> {
  if (Platform.OS === 'web') {
    await shareVcard(profile.slug, mode.id)
    return true
  }
  const [givenName, ...rest] = profile.fullName.trim().split(/\s+/)
  const { phone, email, website, location } = mode.contact
  const site = safeUrl(website)
  return Contact.presentCreateForm({
    givenName,
    familyName: rest.join(' ') || undefined,
    company: mode.companyName ?? mode.businessName ?? undefined,
    jobTitle: mode.designation ?? undefined,
    phones: phone ? [{ label: 'mobile', number: phone }] : undefined,
    emails: email ? [{ label: 'work', address: email }] : undefined,
    addresses: location ? [{ label: 'work', city: location }] : undefined,
    urlAddresses: [{ label: 'Quiree', url: profile.permanentUrl }, ...(site ? [{ label: 'website', url: site }] : [])],
  })
}

/** Shares the contact as a .vcf card. */
export async function shareVcard(slug: string, modeId?: string): Promise<void> {
  const name = `${slug}.vcf`
  await shareFile(await download(publicApi.vcard(slug, modeId), name), name)
}
