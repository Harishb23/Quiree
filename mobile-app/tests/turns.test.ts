import { expect, it } from 'vitest'
import { nearestTurn, wrap } from '@/features/maker/turns'

it('goes round in both directions', () => {
  expect([-1, 0, 5, 7].map((t) => wrap(t, 6))).toEqual([5, 0, 5, 1])
  expect(wrap(3, 1)).toBe(0)
})

it('takes the shortest way to a page', () => {
  expect(nearestTurn(0, 5, 6)).toBe(-1)
  expect(nearestTurn(5, 0, 6)).toBe(6)
  expect(nearestTurn(13, 1, 6)).toBe(13)
  expect(nearestTurn(13, 3, 6)).toBe(15)
})
