import AsyncStorage from '@react-native-async-storage/async-storage'
import { beforeEach, describe, expect, it } from 'vitest'
import { resolveViewerModes, viewerPreference } from '@/lib/viewerPreference'

describe('remembering a viewer’s choice', () => {
  beforeEach(() => AsyncStorage.clear())

  it('saves and loads per profile', async () => {
    await viewerPreference.save('Harish', ['hr', 'hr', 'dev'])
    expect((await viewerPreference.load('harish'))?.modeIds).toEqual(['hr', 'dev'])
    expect(await viewerPreference.load('someone-else')).toBeNull()
  })

  it('ignores damaged values', async () => {
    await AsyncStorage.setItem(viewerPreference.key('harish'), '{not json')
    expect(await viewerPreference.load('harish')).toBeNull()
    await AsyncStorage.setItem(viewerPreference.key('harish'), JSON.stringify({ modeIds: 'oops' }))
    expect(await viewerPreference.load('harish')).toBeNull()
  })
})

describe('which modes a viewer sees', () => {
  const saved = (modeIds: string[]) => ({ modeIds, savedAt: '2026-01-01' })

  it('shows new viewers the owner’s default mode', () => {
    expect(resolveViewerModes(['hr', 'dev', 'ent'], 'dev', null)).toEqual({ modeIds: ['dev'], source: 'default' })
  })

  it('keeps an earlier choice even after the owner changes the default', () => {
    expect(resolveViewerModes(['hr', 'dev', 'ent'], 'ent', saved(['hr']))).toEqual({ modeIds: ['hr'], source: 'saved' })
  })

  it('drops modes that are no longer published', () => {
    expect(resolveViewerModes(['hr', 'ent'], 'ent', saved(['dev', 'hr']))).toEqual({ modeIds: ['hr'], source: 'saved' })
    expect(resolveViewerModes(['dev', 'ent'], 'ent', saved(['hr']))).toEqual({ modeIds: ['ent'], source: 'default' })
  })

  it('falls back to the first mode, or to nothing', () => {
    expect(resolveViewerModes(['dev', 'ent'], 'gone', null)).toEqual({ modeIds: ['dev'], source: 'default' })
    expect(resolveViewerModes([], 'x', saved(['x']))).toEqual({ modeIds: [], source: 'none' })
  })
})
