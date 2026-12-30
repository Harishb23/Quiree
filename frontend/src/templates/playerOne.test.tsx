import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { makeMode } from '../test/fixtures'
import { TemplateRenderer } from './TemplateRenderer'

describe('player-one', () => {
  it('turns its screen with the pad, round and round', async () => {
    const mode = makeMode({
      id: 'm',
      modeName: 'Main',
      templateKey: 'player-one',
      skills: [{ name: 'React', level: 90 }],
      projects: [{ title: 'Project Apollo' }],
      services: [],
      workExperiences: [],
      achievements: [],
    })
    render(<TemplateRenderer templateKey="player-one" fullName="Asha Verma" photoUrl={null} permanentUrl="https://quiree.example/p/asha" mode={mode} />)
    const next = await screen.findByRole('button', { name: 'Next screen' })
    expect(screen.getByText('1/2')).toBeInTheDocument()
    fireEvent.click(next)
    expect(screen.getByText('2/2')).toBeInTheDocument()
    fireEvent.click(next)
    expect(screen.getByText('1/2')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Previous screen' }))
    expect(screen.getByText('2/2')).toBeInTheDocument()
  })
})
