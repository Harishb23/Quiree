import QRCode from 'qrcode'
import { describe, expect, it } from 'vitest'
import { brandedModules, plainModules, type QrDrawing } from '@/qr/matrix'

const URL = 'https://quiree.runasp.net/p/asha-raman?s=qr'

/** Rebuilds which modules a drawing fills, from its path. */
function filled({ n, m, path }: QrDrawing, inset: number) {
  const grid = Array.from({ length: n }, () => Array<boolean>(n).fill(false))
  for (const [, x, y, rest] of path.matchAll(/M([\d.]+) ([\d.]+)h([\d.]+)/g)) {
    const row = Math.round(Number(y) / m)
    const from = Math.round((Number(x) - inset) / m)
    const width = inset ? 1 : Math.round(Number(rest) / m)
    for (let c = from; c < from + width; c++) grid[row]![c] = true
  }
  return grid
}

const inLogo = ({ logoStart: s, logoModules: k }: QrDrawing, r: number, c: number) => r >= s - 1 && r < s + k + 1 && c >= s - 1 && c < s + k + 1

describe('QR drawings', () => {
  it('fill exactly the modules of the code, except the corners and the logo', () => {
    const drawing = brandedModules(URL, 400)
    const { modules } = QRCode.create(URL, { errorCorrectionLevel: 'H' })
    const grid = filled(drawing, Math.round(drawing.m * 0.32 * 100) / 100)
    const n = modules.size
    expect(drawing.n).toBe(n)
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++) {
        const eye = (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7)
        expect(grid[r]![c], `module ${r},${c}`).toBe(!eye && !inLogo(drawing, r, c) && !!modules.get(r, c))
      }
  })

  it('leave nothing out in plain codes', () => {
    const drawing = plainModules(URL, 330, false)
    const { modules } = QRCode.create(URL, { errorCorrectionLevel: 'Q' })
    const grid = filled(drawing, 0)
    for (let r = 0; r < modules.size; r++) for (let c = 0; c < modules.size; c++) expect(grid[r]![c]).toBe(!!modules.get(r, c))
  })

  it('cover far less than the 30% that error correction can repair', () => {
    for (const url of [URL, 'https://quiree.runasp.net/bq/K7NCX4pmvH', `https://quiree.runasp.net/business/${'a'.repeat(80)}`]) {
      const { n, logoStart, logoModules } = brandedModules(url, 400)
      expect(Number.isInteger(logoStart)).toBe(true)
      expect((logoModules + 2) ** 2 / n ** 2).toBeLessThan(0.1)
    }
  })
})
