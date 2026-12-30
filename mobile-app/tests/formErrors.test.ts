import { describe, expect, it } from 'vitest'
import { entryChanged } from '@/lib/forms/entries'
import { emptyModeForm, toPayload, validateMode } from '@/lib/forms/modeForm'
import { linkErrors, linkErrorsToRows } from '@/lib/socialLinks'

describe('messages in lists', () => {
  const before = [{ title: 'Shop app', url: '' }, { title: '', url: 'x' }]

  it('go away once their own field changes', () => {
    const after = [before[0]!, { title: 'New site', url: 'x' }]
    expect(entryChanged('projects.1.title', 'projects', before, after)).toBe(true)
    expect(entryChanged('projects.1.url', 'projects', before, after)).toBe(false)
    expect(entryChanged('projects.0.title', 'projects', before, after)).toBe(false)
    expect(entryChanged('services.1.title', 'projects', before, after)).toBe(false)
    expect(entryChanged('modeName', 'projects', before, after)).toBe(false)
  })

  it('go away when entries move or are removed', () => {
    expect(entryChanged('projects.1.title', 'projects', before, [before[1]!, before[0]!])).toBe(true)
    expect(entryChanged('projects.1.title', 'projects', before, [before[0]!])).toBe(true)
  })

  it('cover links, which have no field name', () => {
    const links = [{ platform: 'GitHub', url: 'a' }]
    expect(entryChanged('socialLinks.0', 'socialLinks', links, [{ platform: 'GitHub', url: 'ab' }])).toBe(true)
    expect(entryChanged('socialLinks.0', 'socialLinks', links, [...links, { platform: 'Website', url: '' }])).toBe(false)
  })
})

describe('messages about social links', () => {
  // The first row is still empty and isn't sent, so the check only sees the second one.
  const form = { ...emptyModeForm('General'), modeName: 'Work', socialLinks: [{ platform: 'LinkedIn' as const, url: '' }, { platform: 'GitHub' as const, url: 'javascript:alert(1)' }] }
  const sent = toPayload(form)

  it('appear at the row they belong to', () => {
    expect(sent.socialLinks).toHaveLength(1)
    const found = linkErrorsToRows(validateMode(sent), sent.socialLinks, form.socialLinks)
    expect(Object.keys(found)).toEqual(['socialLinks.1'])
    expect(Object.keys(linkErrors(found))).toEqual(['1'])
  })

  it('also when the server sent them', () => {
    expect(linkErrorsToRows({ 'socialLinks[0].Url': 'Not valid', email: 'Taken' }, sent.socialLinks, form.socialLinks)).toEqual({ 'socialLinks.1': 'Not valid', email: 'Taken' })
  })
})
