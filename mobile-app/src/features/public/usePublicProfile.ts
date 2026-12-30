import { errorStatus } from '@/api/client'
import { publicApi } from '@/api/endpoints'
import { useAsync } from '@/hooks/useAsync'
import { viewerPreference, type ViewerPreference } from '@/lib/viewerPreference'
import type { PublicProfile } from '@/types/api'

/** Loads a public profile and what this viewer picked last time. `profile` is null when it doesn't exist or is private. */
export function usePublicProfile(slug: string) {
  return useAsync<{ profile: PublicProfile | null; remembered: ViewerPreference | null }>(async () => {
    try {
      const [profile, remembered] = await Promise.all([publicApi.get(slug), viewerPreference.load(slug)])
      return { profile, remembered }
    } catch (e) {
      if (errorStatus(e) === 404) return { profile: null, remembered: null }
      throw e
    }
  }, [slug])
}
