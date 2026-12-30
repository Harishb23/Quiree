import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useSlidingPill } from './useSlidingPill'

const TABS = ['Day', 'Week', 'Month']

function Tabs({ selected, hover }: { selected: string | null; hover?: boolean }) {
  const row = useSlidingPill<HTMLDivElement>({ hover })
  return (
    <div ref={row} role="tablist">
      {TABS.map((t) => (
        <button key={t} role="tab" aria-selected={t === selected}>
          {t}
        </button>
      ))}
    </div>
  )
}

const pill = () => {
  const row = screen.getByRole('tablist')
  return [row.dataset.pill, row.style.getPropertyValue('--pill-x')]
}

describe('useSlidingPill', () => {
  // jsdom has no layout: every tab is 100 wide, one next to the other.
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100)
    vi.spyOn(HTMLElement.prototype, 'offsetLeft', 'get').mockImplementation(function (this: HTMLElement) {
      return TABS.indexOf(this.textContent ?? '') * 100
    })
  })
  afterEach(() => vi.restoreAllMocks())

  it('moves to the selected tab and hides when nothing is selected', () => {
    const { rerender } = render(<Tabs selected="Day" />)
    expect(pill()).toEqual(['on', '0px'])
    rerender(<Tabs selected="Month" />)
    expect(pill()).toEqual(['on', '200px'])
    rerender(<Tabs selected={null} />)
    expect(pill()[0]).toBe('off')
  })

  it('follows the mouse and returns to the selected tab', () => {
    render(<Tabs selected="Day" hover />)
    const over = new MouseEvent('pointerover', { bubbles: true })
    Object.defineProperty(over, 'pointerType', { value: 'mouse' })
    fireEvent(screen.getByText('Week'), over)
    expect(pill()).toEqual(['on', '100px'])
    fireEvent(screen.getByRole('tablist'), new MouseEvent('pointerleave'))
    expect(pill()).toEqual(['on', '0px'])
  })
})
