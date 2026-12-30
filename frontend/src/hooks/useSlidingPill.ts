import { useCallback, useLayoutEffect, useRef } from 'react'

const SELECTED = [
  '[aria-current="page"]',
  '[aria-selected="true"]',
  '[aria-checked="true"]',
  '[aria-pressed="true"]',
]
  .map((s) => `:scope > ${s}`)
  .join()

function place(box: HTMLElement, item: HTMLElement | null) {
  if (!item?.offsetWidth) {
    if (box.dataset.pill) box.dataset.pill = 'off'
    return
  }
  box.style.setProperty('--pill-x', `${item.offsetLeft}px`)
  box.style.setProperty('--pill-y', `${item.offsetTop}px`)
  box.style.setProperty('--pill-w', `${item.offsetWidth}px`)
  box.style.setProperty('--pill-h', `${item.offsetHeight}px`)
  if (box.dataset.pill !== 'on') {
    // Hidden so far: it shows up where it belongs instead of flying in from its last place.
    void box.offsetWidth
    box.dataset.pill = 'on'
  }
}

function placeOnSelected(box: HTMLElement) {
  const item = box.querySelector<HTMLElement>(SELECTED)
  place(box, item)
  // The middle of the selected one, for a mark that stays there while the highlight follows the mouse.
  if (item?.offsetWidth) box.style.setProperty('--selected-x', `${item.offsetLeft + item.offsetWidth / 2}px`)
  box.toggleAttribute('data-selected', !!item?.offsetWidth)
}

/**
 * One highlight for a row (or column) of links or tabs that glides to the selected one, and with `hover` to the
 * one under the mouse. Returns the ref for the row; the items must be its direct children. Goes with the
 * `sliding-pill` style mixin and works without re-rendering anything.
 */
export function useSlidingPill<T extends HTMLElement>({ hover = false } = {}) {
  const row = useRef<T | null>(null)

  // After every render: another item may be selected now.
  useLayoutEffect(() => {
    if (row.current) placeOnSelected(row.current)
  })

  return useCallback(
    (box: T | null) => {
      row.current = box
      if (!box) return
      const back = () => placeOnSelected(box)
      const sizes = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(back)
      sizes?.observe(box)
      const follow = (e: PointerEvent) => {
        const item = (e.target as Element).closest<HTMLElement>('a, button')
        if (e.pointerType === 'mouse' && item?.parentElement === box) place(box, item)
      }
      if (hover) {
        box.addEventListener('pointerover', follow)
        box.addEventListener('pointerleave', back)
      }
      return () => {
        row.current = null
        sizes?.disconnect()
        box.removeEventListener('pointerover', follow)
        box.removeEventListener('pointerleave', back)
      }
    },
    [hover],
  )
}
