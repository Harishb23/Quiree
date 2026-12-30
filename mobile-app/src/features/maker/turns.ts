/** Which of `count` pages is shown after any number of turns, also backwards. */
export function wrap(turn: number, count: number): number {
  'worklet'
  return ((turn % count) + count) % count
}

/** The turn that shows page `index` and is the fewest steps away from the current one. */
export function nearestTurn(turn: number, index: number, count: number): number {
  const ahead = wrap(index - wrap(turn, count), count)
  return turn + (ahead > count / 2 ? ahead - count : ahead)
}
