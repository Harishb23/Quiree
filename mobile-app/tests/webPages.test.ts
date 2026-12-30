import { existsSync, readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { cardThemes } from '@/profile/cardThemes'
import type { PublicProfile } from '@/types/api'
import type { PublicBusiness } from '@/types/business'
import { FULL_PAGES, isWebDesign, SHOPS } from '@/web/drawnInApp'
import { hasPhonePictures, pageScript, readMessage, staysInPage, withPage } from '@/web/pageScript'
import { profileRequest, shopRequest } from '@/web/requests'

const keysOf = (file: string, name: string) => {
  const body = new RegExp(`${name}[^=]*= \\{([\\s\\S]*?)\\n\\}`).exec(readFileSync(file, 'utf8'))![1]!
  return [...body.matchAll(/^ {2}'([a-z-]+)':/gm)].map((m) => m[1])
}

describe('which designs the app draws', () => {
  it('matches the designs that are really in the app', () => {
    expect(keysOf('src/profile/registry.tsx', 'const fullPages')).toEqual(FULL_PAGES)
    expect(keysOf('src/storefront/Storefront.tsx', 'const DESIGNS')).toEqual(SHOPS)
    for (const key of [...FULL_PAGES, ...SHOPS, ...cardThemes.map((t) => t.key)]) expect(isWebDesign(key)).toBe(false)
  })
  it('leaves everything else to the website, also designs of the future', () => {
    for (const key of ['vinyl', 'jewel-vault', 'something-new']) expect(isWebDesign(key)).toBe(true)
    for (const none of [null, undefined, '']) expect(isWebDesign(none)).toBe(false)
  })
  it('has a picture for every one of the 40 website designs', () => {
    const source = readFileSync('src/web/designs.ts', 'utf8')
    const pictures = [...source.matchAll(/require\('\.\.\/\.\.\/(assets\/designs\/([a-z-]+)\.webp)'\)/g)]
    expect(pictures).toHaveLength(40)
    for (const [, file, key] of pictures) {
      expect(existsSync(file!)).toBe(true)
      expect(isWebDesign(key)).toBe(true)
    }
  })
})

describe('the page handed to the phone', () => {
  const shell = '<!doctype html><html><head lang="en"><title>Q</title></head><body><div id="root"></div></body></html>'
  const request = { path: '/p/a', api: '/api/public/a', data: { name: '</script><script>alert(1)</script>\u2028' } }

  it('starts with our part and cannot be broken by what people typed', () => {
    const html = withPage(shell, request)!
    expect(html.indexOf('<script>')).toBeLessThan(html.indexOf('<title>'))
    expect(html.match(/<\/script>/g)).toHaveLength(1)
    expect(() => new Function(pageScript(request))).not.toThrow()
  })
  it('refuses something that is not the website', () => {
    expect(withPage('<html><head></head><body>Sign in to the hotel Wi-Fi</body></html>', request)).toBeNull()
  })
  it('keeps the website inside and sends everything else to other apps', () => {
    const at = 'https://quiree.example'
    expect(staysInPage(`${at}/p/a`, at)).toBe(true)
    expect(staysInPage('about:blank', at)).toBe(true)
    for (const url of ['https://quiree.example.evil.com/', 'https://wa.me/91', 'tel:+91', 'mailto:a@b.c', 'intent://x']) expect(staysInPage(url, at)).toBe(false)
  })
  it('ignores messages it does not know', () => {
    expect(readMessage('{"t":"ready"}')).toEqual({ t: 'ready' })
    for (const text of ['', 'null', '5', '{"a":1}']) expect(readMessage(text)).toBeNull()
  })
})

describe('what the page is filled with', () => {
  it('asks for the same address as the website and leaves out pictures that are only on the phone', () => {
    const r = profileRequest({ slug: 'asha raman', photoUrl: 'file:///x.jpg', modes: [] } as unknown as PublicProfile, { preview: true })
    expect(r).toMatchObject({ path: '/p/asha%20raman', api: '/api/public/asha%20raman', preview: true, data: { photoUrl: null } })
  })
  it('knows when a picture has not left the phone yet', () => {
    expect(hasPhonePictures({ photoUrl: 'file:///x.jpg' })).toBe(true)
    expect(hasPhonePictures({ gallery: [{ url: 'content://media/1' }] })).toBe(true)
    expect(hasPhonePictures({ photoUrl: '/uploads/a.jpg', summary: 'My data: all of it' })).toBe(false)
  })
  it('opens what a campaign code points to', () => {
    const shop = { slug: 'bloom', logoUrl: '/uploads/l.png', coverUrl: null } as unknown as PublicBusiness
    expect(shopRequest(shop, {}).path).toBe('/business/bloom')
    expect(shopRequest(shop, { target: { open: 'product', id: '7' } })).toMatchObject({ path: '/business/bloom?open=product&id=7', api: '/api/public/businesses/bloom', data: { logoUrl: '/uploads/l.png' } })
  })
})
