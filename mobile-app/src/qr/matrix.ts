import QRCode from 'qrcode'

export interface QrDrawing {
  /** Modules along one side. */
  n: number
  /** Size of one module in drawing units. */
  m: number
  path: string
  /** Square kept free in the centre for a logo: first module and width, in modules. */
  logoStart: number
  logoModules: number
}

const r2 = (v: number) => Math.round(v * 100) / 100

/** About 22% of the code, odd so it centres on a module. */
const logoArea = (n: number) => {
  const logoModules = Math.round(n * 0.22) | 1
  return { logoModules, logoStart: (n - logoModules) / 2 }
}

function insideLogo(r: number, c: number, start: number, size: number) {
  return r >= start - 1 && r < start + size + 1 && c >= start - 1 && c < start + size + 1
}

/**
 * Rounded modules without the three corner eyes and the centre, which are drawn separately.
 * Error correction H easily copes with the centre logo.
 */
export function brandedModules(url: string, size: number): QrDrawing {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: 'H' })
  const n = modules.size
  const m = size / n
  const { logoModules, logoStart } = logoArea(n)
  const inEye = (r: number, c: number) => (r < 7 && c < 7) || (r < 7 && c >= n - 7) || (r >= n - 7 && c < 7)
  const k = r2(m * 0.32)
  const edge = r2(m - 2 * k)
  // One rounded square, drawn relative to its own top-left corner.
  const cell = `h${edge}a${k} ${k} 0 0 1 ${k} ${k}v${edge}a${k} ${k} 0 0 1 ${-k} ${k}h${-edge}a${k} ${k} 0 0 1 ${-k} ${-k}v${-edge}a${k} ${k} 0 0 1 ${k} ${-k}z`
  let path = ''
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) if (modules.get(r, c) && !inEye(r, c) && !insideLogo(r, c, logoStart, logoModules)) path += `M${r2(c * m + k)} ${r2(r * m)}${cell}`
  return { n, m, path, logoStart, logoModules }
}

/** Square modules, optionally leaving room for a logo. */
export function plainModules(url: string, size: number, withLogo: boolean): QrDrawing {
  const { modules } = QRCode.create(url, { errorCorrectionLevel: withLogo ? 'H' : 'Q' })
  const n = modules.size
  const m = size / n
  const { logoModules, logoStart } = logoArea(n)
  let path = ''
  for (let r = 0; r < n; r++)
    for (let c = 0; c < n; c++) {
      if (!modules.get(r, c) || (withLogo && insideLogo(r, c, logoStart, logoModules))) continue
      // Join neighbours into one bar: fewer shapes, and no hairline gaps between modules.
      let run = 1
      while (c + run < n && modules.get(r, c + run) && !(withLogo && insideLogo(r, c + run, logoStart, logoModules))) run++
      path += `M${r2(c * m)} ${r2(r * m)}h${r2(run * m)}v${r2(m)}h${r2(-run * m)}z`
      c += run - 1
    }
  return { n, m, path, logoStart, logoModules }
}
