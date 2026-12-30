import AsyncStorage from '@react-native-async-storage/async-storage'
import { beforeEach, describe, expect, it } from 'vitest'
import { inTurn } from '@/lib/inTurn'
import { lastShop } from '@/lib/lastShop'
import { localCache } from '@/lib/localCache'
import { recents } from '@/lib/recents'
import { hasRunOut, tokenEnd } from '@/lib/session'

const token = (payload: object) => `x.${Buffer.from(JSON.stringify(payload)).toString('base64url')}.y`
const settled = () => new Promise((r) => setTimeout(r, 5))

beforeEach(async () => {
  localCache.clear()
  await settled()
  await AsyncStorage.clear()
})

describe('what the phone keeps of the main pages', () => {
  it('is there at once after a restart', async () => {
    localCache.set('overview', { total: 3 })
    await settled()
    expect(await AsyncStorage.getAllKeys()).toEqual(['quiree.cache.overview'])
    await localCache.restore()
    expect(localCache.get('overview')).toEqual({ total: 3 })
  })

  it('is gone with the account, and nothing else with it', async () => {
    await AsyncStorage.setItem('quiree.other', '1')
    localCache.set('overview', 1)
    localCache.clear()
    await settled()
    expect(localCache.get('overview')).toBeUndefined()
    expect(await AsyncStorage.getAllKeys()).toEqual(['quiree.other'])
  })
})

describe('jobs in turn', () => {
  it('run one after another, and one that fails doesn’t stop the next', async () => {
    const queue = inTurn()
    const log: string[] = []
    const slow = queue(async () => {
      await settled()
      log.push('slow')
    })
    const broken = queue(async () => {
      throw new Error('no')
    })
    await Promise.all([slow, broken, queue(async () => void log.push('last'))])
    expect(log).toEqual(['slow', 'last'])
    expect(await broken).toBeNull()
  })
})

describe('recently opened', () => {
  const person = (slug: string) => ({ kind: 'person' as const, slug, name: slug, note: null, photoUrl: null })

  it('lists everyone once, the latest first', async () => {
    await recents.add(person('a'), 1)
    await recents.add(person('b'), 2)
    await recents.add({ ...person('a'), kind: 'shop' }, 3)
    await recents.add(person('a'), 4)
    expect((await recents.list()).map((r) => [r.kind, r.slug, r.at])).toEqual([
      ['person', 'a', 4],
      ['shop', 'a', 3],
      ['person', 'b', 2],
    ])
    await recents.remove(person('a'))
    expect((await recents.list()).map((r) => r.kind)).toEqual(['shop', 'person'])
    await recents.clear()
    expect(await recents.list()).toEqual([])
  })

  it('keeps no more than twenty', async () => {
    for (let i = 0; i < 25; i++) await recents.add(person(`p${i}`), i)
    const list = await recents.list()
    expect(list).toHaveLength(20)
    expect(list[0]!.slug).toBe('p24')
  })
})

describe('the shop whose code is shown', () => {
  it('is the one someone last worked in, or the only one', () => {
    expect(lastShop.get()).toBeNull()
    localCache.set('businesses', [{ id: 'one' }])
    expect(lastShop.get()).toBe('one')
    localCache.set('businesses', [{ id: 'one' }, { id: 'two' }])
    expect(lastShop.get()).toBeNull()
    lastShop.set('two')
    expect(lastShop.get()).toBe('two')
    localCache.set('businesses', [{ id: 'one' }, { id: 'three' }])
    expect(lastShop.get()).toBeNull()
  })
})

describe('a session', () => {
  it('ends when its token says so', () => {
    const end = 1_800_000_000
    expect(tokenEnd(token({ exp: end }))).toBe(end * 1000)
    expect(hasRunOut(token({ exp: end }), end * 1000 - 120_000)).toBe(false)
    expect(hasRunOut(token({ exp: end }), end * 1000 + 1)).toBe(true)
  })

  it('is left to the server when the token can’t be read', () => {
    expect(tokenEnd('nonsense')).toBeNull()
    expect(hasRunOut('nonsense', Date.now())).toBe(false)
  })
})
