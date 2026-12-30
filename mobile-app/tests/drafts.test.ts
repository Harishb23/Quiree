import { expect, it } from 'vitest'
import { drafts } from '@/lib/drafts'

it('gives a draft back only for the same version of the form', async () => {
  await drafts.save('card', 'v1', { name: 'Asha' })
  expect(await drafts.load('card', 'v1')).toEqual({ name: 'Asha' })
  expect(await drafts.load('card', 'v2')).toBeNull()
  // It was for an older version, so it is gone for good.
  expect(await drafts.load('card', 'v1')).toBeNull()
})

it('never brings back a draft that was thrown away while it was being saved', async () => {
  void drafts.save('card', 'v1', { name: 'Asha' })
  void drafts.forget('card')
  expect(await drafts.load('card', 'v1')).toBeNull()
})

it('forgets all drafts at once', async () => {
  await drafts.save('a', 'x', 1)
  await drafts.save('b', 'x', 2)
  await drafts.forgetAll()
  expect(await drafts.load('a', 'x')).toBeNull()
  expect(await drafts.load('b', 'x')).toBeNull()
})
