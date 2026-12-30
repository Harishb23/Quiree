/**
 * Runs jobs one after another. Saving on the phone takes a moment, so without this a late "save" could bring back
 * what was deleted right after it. A job that fails gives null and doesn't stop the next one.
 */
export function inTurn() {
  let last: Promise<unknown> = Promise.resolve()
  return <T>(job: () => Promise<T>): Promise<T | null> => {
    const next = last.then(job).catch(() => null)
    last = next
    return next
  }
}
