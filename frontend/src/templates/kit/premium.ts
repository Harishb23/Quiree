import { useEffect, type CSSProperties } from 'react'
import { shortIntro } from '../../lib/profileIntro'
import type { ProfileView } from './useProfileView'

/** Loads the Google fonts of one design, only when that design is shown. `families`: "Caveat:wght@600;700". */
export function useFonts(...families: string[]) {
  const href = `https://fonts.googleapis.com/css2?${families.map((f) => `family=${f.replace(/ /g, '+')}`).join('&')}&display=swap`
  useEffect(() => {
    // Stays for the rest of the visit: the same design is often shown several times.
    if (document.head.querySelector(`link[href="${href}"]`)) return
    const link = document.createElement('link')
    link.rel = 'stylesheet'
    link.href = href
    document.head.append(link)
  }, [href])
}

/** `--n`: letters in the longest word, for styles that make a name as large as its place allows. */
export const fit = (text: string, least = 4) =>
  ({ '--n': Math.max(least, ...text.split(/\s+/).map((w) => Array.from(w).length)) }) as CSSProperties

/** The first sentences of the "About" text, when it is shown. */
export const introOf = (v: ProfileView, max: number) => (v.show('about') ? shortIntro(v.data.summary ?? v.data.businessDescription, max) : null)

/** The place, when contact details are shown. */
export const placeOf = (v: ProfileView) => (v.show('contact') ? v.mode.contact.location?.split(',')[0]?.trim() || null : null)

const yearOf = (date: string | null | undefined) => Number(date?.slice(0, 4)) || null

/** Year of the first job. */
export function workingSince(v: ProfileView): number | null {
  if (!v.show('experience')) return null
  const years = v.data.experiences.map((x) => yearOf(x.startDate)).filter((y): y is number => !!y)
  return years.length ? Math.min(...years) : null
}

/** Names of what the person offers, or made, or can do: the first of these lists that has something. */
export function highlights(v: ProfileView): { title: string; names: string[] } {
  const lists = [
    { title: 'Services', names: v.show('services') ? v.data.services.map((x) => x.name) : [] },
    { title: 'Projects', names: v.show('projects') ? v.data.projects.map((x) => x.title) : [] },
    { title: 'Skills', names: v.show('skills') ? v.mode.skills.map((x) => x.name) : [] },
    { title: 'Experience', names: v.show('experience') ? v.data.experiences.map((x) => x.title) : [] },
  ]
  return lists.find((l) => l.names.length > 0) ?? { title: '', names: [] }
}

export interface Stop {
  kind: 'work' | 'study'
  year: number | null
  title: string
  place: string | null
  now: boolean
}

/** Studies and jobs from the first to the latest. */
export function careerStops(v: ProfileView): Stop[] {
  const study: Stop[] = v.show('education')
    ? v.data.educations.map((e) => ({ kind: 'study' as const, year: e.startYear ?? e.endYear ?? null, title: e.degree, place: e.institution ?? null, now: false })).reverse()
    : []
  const work: Stop[] = v.show('experience')
    ? v.data.experiences.map((x) => ({ kind: 'work' as const, year: yearOf(x.startDate), title: x.title, place: x.company ?? null, now: !!x.isCurrent })).reverse()
    : []
  const all = [...study, ...work]
  return all.every((s) => s.year) ? all.sort((a, b) => a.year! - b.year!) : all
}
