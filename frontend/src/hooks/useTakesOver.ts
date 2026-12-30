import { useState } from 'react'

const isShowing = () => {
  const loader = document.querySelector('.q-loader, [data-loader]')
  return !!loader && getComputedStyle(loader).opacity !== '0'
}

/**
 * For loading screens: true when another one can be seen right now (the one in index.html, or that of the
 * screen before). The new one then takes its place at once instead of fading in again.
 */
export function useTakesOver() {
  const [takesOver] = useState(isShowing)
  return takesOver
}
