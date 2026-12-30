import { useState } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Modal, WhileOpen } from './Surface'

/** jsdom has no transitions; this one ends when the test says so. */
function slowTransitions() {
  let end = () => {}
  class CSSTransition {
    finished = new Promise<void>((done) => (end = done))
  }
  vi.stubGlobal('CSSTransition', CSSTransition)
  Element.prototype.getAnimations = () => [new CSSTransition() as unknown as Animation]
  return () => act(async () => end())
}

afterEach(() => {
  vi.unstubAllGlobals()
  delete (Element.prototype as Partial<Element>).getAnimations
})

function Page({ onClose }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <button onClick={() => setOpen(true)}>Open</button>
      <Modal open={open} title="Hello" onClose={() => (setOpen(false), onClose?.())}>
        <input aria-label="Name" />
      </Modal>
    </>
  )
}

const openDialog = () => {
  const button = screen.getByText('Open')
  button.focus()
  fireEvent.click(button)
  return screen.getByRole('dialog', { name: 'Hello' })
}

describe('Modal', () => {
  it('takes the focus, holds the page and gives both back when it closes', () => {
    render(<Page />)
    const dialog = openDialog()
    expect(dialog).toHaveFocus()
    expect(document.body.style.overflow).toBe('hidden')

    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByText('Open')).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })

  it('leaves the cursor where it is while the page around it renders again', () => {
    const { rerender } = render(<Page onClose={() => {}} />)
    openDialog()
    screen.getByLabelText('Name').focus()
    rerender(<Page onClose={() => {}} />)
    expect(screen.getByLabelText('Name')).toHaveFocus()
  })

  it('stays until it has faded out, but the page can be used right away', async () => {
    const finish = slowTransitions()
    render(<Page />)
    openDialog()
    fireEvent.click(screen.getByLabelText('Close'))

    const leaving = document.querySelector('[data-leaving]')
    expect(leaving).toContainElement(screen.getByText('Hello'))
    expect(leaving).toHaveAttribute('inert')
    expect(screen.getByText('Open')).toHaveFocus()
    expect(document.body.style.overflow).toBe('')

    await finish()
    expect(screen.queryByText('Hello')).toBeNull()
  })

  it('also fades out when the component around it goes away', async () => {
    const finish = slowTransitions()
    const Details = () => (
      <Modal open title="Details" onClose={() => {}}>
        All about it
      </Modal>
    )
    const { rerender } = render(<WhileOpen>{<Details />}</WhileOpen>)
    rerender(<WhileOpen>{false}</WhileOpen>)
    expect(screen.getByText('All about it')).toBeInTheDocument()
    await finish()
    expect(screen.queryByText('All about it')).toBeNull()
  })

  it('never shows what was typed into the last one, not even while that is still fading out', () => {
    slowTransitions()
    function Reply({ to, onClose }: { to: string; onClose: () => void }) {
      const [text, setText] = useState('')
      return (
        <Modal open title={`Reply to ${to}`} onClose={onClose}>
          <input aria-label="Your reply" value={text} onChange={(e) => setText(e.target.value)} />
        </Modal>
      )
    }
    function Customers() {
      const [to, setTo] = useState<string | null>(null)
      return (
        <>
          <button onClick={() => setTo('Asha')}>Asha</button>
          <button onClick={() => setTo('Ravi')}>Ravi</button>
          <WhileOpen>{to && <Reply to={to} onClose={() => setTo(null)} />}</WhileOpen>
        </>
      )
    }
    render(<Customers />)
    fireEvent.click(screen.getByText('Asha'))
    fireEvent.change(screen.getByLabelText('Your reply'), { target: { value: 'Dear Asha' } })
    fireEvent.keyDown(document, { key: 'Escape' })
    fireEvent.click(screen.getByText('Ravi'))

    expect(document.querySelector('[data-leaving]')).toHaveTextContent('Reply to Asha')
    const dialog = screen.getByRole('dialog', { name: 'Reply to Ravi' })
    expect(within(dialog).getByLabelText('Your reply')).toHaveValue('')
  })
})
