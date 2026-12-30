import { readFileSync } from 'node:fs'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { hideScanScene, openScanScene, showScanScene } from './scanScene'

const owner = { name: 'Asha Rao' }
const state = () => document.documentElement.dataset.scan

describe('Opening scene after a scan', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    document.body.innerHTML =
      '<div id="scan-scene"><div class="q-open-face"><span></span></div><div class="q-open-text"><strong></strong><em></em></div></div>'
    vi.stubGlobal('matchMedia', () => ({ matches: false }))
  })
  afterEach(() => {
    vi.runAllTimers()
    vi.useRealTimers()
    vi.unstubAllGlobals()
    document.body.innerHTML = ''
    delete document.documentElement.dataset.scan
  })

  it('is seen for a moment, introduces the owner, opens the page and is gone afterwards', async () => {
    showScanScene()
    expect(state()).toBe('on')
    const ready = vi.fn()
    void openScanScene({ name: '<b>Asha</b> Rao', line: 'Architect' }).then(ready)
    await vi.advanceTimersByTimeAsync(900)
    expect(state()).toBe('on')
    await vi.advanceTimersByTimeAsync(300)
    expect(state()).toBe('meet')
    expect(document.querySelector('strong')!.textContent).toBe('<b>Asha</b> Rao')
    expect(document.querySelector('em')!.textContent).toBe('Architect')
    expect(document.querySelector('.q-open-face span')!.textContent).not.toBe('')
    expect(ready).not.toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(1300)
    expect(ready).toHaveBeenCalled()
    await vi.advanceTimersByTimeAsync(100)
    expect(state()).toBe('open')
    await vi.advanceTimersByTimeAsync(1000)
    expect(state()).toBeUndefined()
  })

  it('goes away when the visitor leaves while the owner is introduced', async () => {
    showScanScene()
    void openScanScene(owner)
    await vi.advanceTimersByTimeAsync(1300)
    expect(state()).toBe('meet')
    hideScanScene()
    await vi.advanceTimersByTimeAsync(3000)
    expect(state()).toBeUndefined()
  })

  it('goes away when there is nothing to open', async () => {
    showScanScene()
    hideScanScene()
    expect(state()).toBe('off')
    await vi.advanceTimersByTimeAsync(300)
    expect(state()).toBeUndefined()
  })

  it('does not hold anybody up who wants less motion, or without a scene', async () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    showScanScene()
    await openScanScene(owner)
    vi.runAllTimers()
    expect(state()).toBeUndefined()
    document.body.innerHTML = ''
    showScanScene()
    expect(state()).toBeUndefined()
    await openScanScene(owner)
  })

  it('has a shop front for a business and circling photos for a person', () => {
    const html = readFileSync('index.html', 'utf8')
    const start = /<script>([\s\S]*?)<\/script>/.exec(html)![1]!
    const kindAt = (path: string) => {
      const html = { dataset: {} as Record<string, string> }
      const links: string[] = []
      const page = { documentElement: html, createElement: () => ({}), head: { appendChild: (l: { href: string }) => links.push(l.href) } }
      new Function('document', 'location', start)(page, { pathname: path })
      return [html.dataset.scan, html.dataset.scanKind, ...links]
    }
    expect(kindAt('/p/asha')).toEqual(['on', undefined, '/icons/opening-tiles.webp'])
    for (const path of ['/business/bloom', '/bq/ab12']) expect(kindAt(path)).toEqual(['on', 'shop', '/icons/opening-shop.webp'])
    for (const path of ['/', '/business', '/business/1/qr']) expect(kindAt(path)).toEqual([undefined, undefined])
    for (const part of ['q-shop-awning', 'q-shop-sign', 'q-open-ring', 'q-open-store', 'q-open-person']) expect(html).toContain(part)
  })

  it('goes back to the scene of a person when a profile is opened from a business', () => {
    document.documentElement.dataset.scanKind = 'shop'
    showScanScene()
    expect(document.documentElement.dataset.scanKind).toBeUndefined()
  })

  it('stays when the visitor has already gone on to another profile', async () => {
    showScanScene()
    void openScanScene(owner, () => false)
    await vi.advanceTimersByTimeAsync(2000)
    expect(state()).toBe('on')
  })
})
