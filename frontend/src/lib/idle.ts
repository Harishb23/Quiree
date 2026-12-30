/** Runs `task` as soon as the page has not been scrolled for a moment. Returns a function that calls it off. */
export function whenStill(task: () => void, quietMs = 160) {
  let timer = 0
  const cancel = () => {
    window.clearTimeout(timer)
    window.removeEventListener('scroll', wait)
  }
  function wait() {
    window.clearTimeout(timer)
    timer = window.setTimeout(() => {
      cancel()
      task()
    }, quietMs)
  }
  window.addEventListener('scroll', wait, { passive: true })
  wait()
  return cancel
}

/** Runs `task` once the browser has nothing more urgent to do. Returns a function that calls it off. */
export function whenIdle(task: () => void, headStartMs = 0) {
  let idle = 0
  const timer = window.setTimeout(() => {
    if (window.requestIdleCallback) idle = window.requestIdleCallback(task, { timeout: 4000 })
    else task()
  }, headStartMs)
  return () => {
    window.clearTimeout(timer)
    if (idle) window.cancelIdleCallback(idle)
  }
}
