let holders = 0
let before = { overflow: '', paddingRight: '' }

/**
 * Keeps the page behind a dialog from scrolling; the returned function lets go again. The room of the
 * scrollbar stays taken, so nothing on the page moves sideways when it disappears.
 */
export function holdPage() {
  const { style } = document.body
  if (holders++ === 0) {
    before = { overflow: style.overflow, paddingRight: style.paddingRight }
    const scrollbar = window.innerWidth - document.documentElement.clientWidth
    if (scrollbar > 0 && scrollbar < 40) style.paddingRight = `${scrollbar}px`
    style.overflow = 'hidden'
  }
  return () => {
    if (--holders === 0) Object.assign(style, before)
  }
}
