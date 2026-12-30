import type { Skill } from '../types/api'

/** The first whole sentences that fit, or else the text cut after a word. */
export function shortIntro(text: string | null | undefined, max = 170): string | null {
  const clean = text?.replace(/\s+/g, ' ').trim()
  if (!clean) return null
  if (clean.length <= max) return clean
  let out = ''
  for (const sentence of clean.split(/(?<=[.!?])\s+/)) {
    if ((out ? out.length + 1 : 0) + sentence.length > max) break
    out += (out ? ' ' : '') + sentence
  }
  if (out.length >= 40) return out
  const cut = clean.slice(0, max)
  return `${cut.slice(0, Math.max(cut.lastIndexOf(' '), max - 30)).replace(/[\s,;:.–—-]+$/, '')}…`
}

/** The strongest skills first; without levels the owner's own order. */
export function keySkills(skills: Skill[], count = 5): string[] {
  const names = [...skills].sort((a, b) => (b.level ?? 0) - (a.level ?? 0)).map((s) => s.name.trim())
  return [...new Set(names.filter(Boolean))].slice(0, count)
}
