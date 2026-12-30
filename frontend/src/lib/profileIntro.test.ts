import { describe, expect, it } from 'vitest'
import { keySkills, shortIntro } from './profileIntro'

describe('shortIntro', () => {
  it('keeps a short text and has nothing to say without one', () => {
    expect(shortIntro('  Hello\n there. ')).toBe('Hello there.')
    expect(shortIntro('   ')).toBeNull()
    expect(shortIntro(null)).toBeNull()
  })

  it('ends after a whole sentence, or else after a whole word', () => {
    const first = 'This first sentence is long enough to stand alone.'
    expect(shortIntro(`${first} ${'word '.repeat(60)}`)).toBe(first)
    const cut = shortIntro('word '.repeat(60))!
    expect(cut).toMatch(/word…$/)
    expect(cut.length).toBeLessThanOrEqual(171)
    expect(shortIntro('x'.repeat(400))!.length).toBeLessThanOrEqual(171)
  })
})

describe('keySkills', () => {
  it('takes the strongest first and keeps the order of the owner otherwise', () => {
    expect(keySkills([{ name: 'A' }, { name: 'B', level: 90 }, { name: 'C' }, { name: 'A' }], 3)).toEqual(['B', 'A', 'C'])
  })
})
