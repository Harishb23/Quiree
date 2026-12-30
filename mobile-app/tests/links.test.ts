import { describe, expect, it } from 'vitest'
import { config } from '@/config'
import { accountTypeFrom, homeOf } from '@/lib/accounts'
import { classifyProfileLink } from '@/lib/profileEvents'
import { scanTarget } from '@/lib/scan'
import { normalizeSocialLinks } from '@/lib/socialLinks'
import { assetUrl, displayUrl, isValidWebLink, normalizeUrlInput, normalizeWhatsApp, safeUrl, telHref } from '@/lib/url'

describe('scanned codes', () => {
  it('open profiles and businesses inside the app, whatever the domain', () => {
    expect(scanTarget('https://quiree.runasp.net/p/asha-raman')).toBe('/p/asha-raman?from=app')
    expect(scanTarget(' https://www.example.com/q/asha-raman/ ')).toBe('/p/asha-raman?from=app')
    expect(scanTarget('http://localhost:5175/business/blossom-bake')).toBe('/business/blossom-bake?from=app')
    expect(scanTarget('https://quiree.runasp.net/bq/K7NCX4pmvH')).toBe('/bq/K7NCX4pmvH')
  })

  it('are left alone when they lead somewhere else', () => {
    for (const other of ['hello', '', 'WIFI:S:home;T:WPA;P:secret;;', 'javascript:alert(1)', 'https://example.com/p', 'https://example.com/p/a/b', 'https://example.com/p/%2e%2e%2fadmin', 'https://example.com/pricing/pro'])
      expect(scanTarget(other)).toBeNull()
  })
})

describe('typed links', () => {
  it('get https:// when it is missing', () => {
    expect(normalizeUrlInput(' linkedin.com/in/me ')).toBe('https://linkedin.com/in/me')
    expect(normalizeUrlInput('http://example.com')).toBe('http://example.com')
    expect(normalizeUrlInput('')).toBe('')
  })

  it('must be real web addresses', () => {
    expect(isValidWebLink('yourshop.com')).toBe(true)
    for (const bad of ['my&shop', 'me@example.com', 'javascript:alert(1)', '', null]) expect(isValidWebLink(bad)).toBe(false)
  })

  it('never let scripts through', () => {
    expect(safeUrl('javascript:alert(1)')).toBeUndefined()
    expect(safeUrl('data:text/html,x')).toBeUndefined()
    expect(safeUrl('https://example.com/a')).toBe('https://example.com/a')
  })

  it('turn phone numbers into WhatsApp and call links', () => {
    expect(normalizeWhatsApp('+91 98765 43210')).toBe('https://wa.me/919876543210')
    expect(telHref('+91 (987) 654-3210')).toBe('tel:+919876543210')
    expect(normalizeSocialLinks([{ platform: 'WhatsApp', url: '98765 43210' }, { platform: 'GitHub', url: 'github.com/me' }, { platform: 'Website', url: ' ' }])).toEqual([
      { platform: 'WhatsApp', url: 'https://wa.me/9876543210' },
      { platform: 'GitHub', url: 'https://github.com/me' },
    ])
  })

  it('are shown without the technical part', () => {
    expect(displayUrl('https://example.com/')).toBe('example.com')
  })
})

describe('pictures', () => {
  it('load from the website, or from the phone while they are being chosen', () => {
    expect(assetUrl('/uploads/a.png')).toBe(`${config.origin}/uploads/a.png`)
    expect(assetUrl('file:///data/photo.jpg')).toBe('file:///data/photo.jpg')
    expect(assetUrl('https://cdn.example.com/a.png')).toBe('https://cdn.example.com/a.png')
    expect(assetUrl('javascript:alert(1)')).toBeUndefined()
    expect(assetUrl(null)).toBeUndefined()
  })
})

describe('taps on a profile', () => {
  it('are counted by kind', () => {
    expect(classifyProfileLink('tel:+91')).toEqual({ type: 'ContactClick', detail: 'phone' })
    expect(classifyProfileLink('https://wa.me/91')).toEqual({ type: 'ContactClick', detail: 'whatsapp' })
    expect(classifyProfileLink('https://www.google.com/maps/dir/?x=1')).toEqual({ type: 'ContactClick', detail: 'directions' })
    expect(classifyProfileLink('https://github.com/me', { social: 'GitHub' })).toEqual({ type: 'SocialClick', detail: 'github' })
    expect(classifyProfileLink('https://example.com')).toBeNull()
  })
})

describe('accounts', () => {
  it('each open their own part of the app', () => {
    expect(homeOf({ accountType: 'Personal', role: 'User' })).toBe('/personal')
    expect(homeOf({ accountType: 'Business', role: 'User' })).toBe('/manage')
    expect(homeOf({ accountType: 'Personal', role: 'Admin' })).toBe('/admin')
    expect(homeOf(null)).toBe('/')
  })

  it('read the type from links such as /register?type=business', () => {
    expect(accountTypeFrom('business')).toBe('Business')
    expect(accountTypeFrom(['Business'])).toBe('Business')
    expect(accountTypeFrom(undefined)).toBe('Personal')
  })
})
