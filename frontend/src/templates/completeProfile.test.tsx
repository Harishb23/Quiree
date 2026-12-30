import { describe, expect, it } from 'vitest'
import { render, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ProfileCard } from '../cards/ProfileCard'
import { makeMode } from '../test/fixtures'
import { RemainingSections } from './kit/RemainingSections'
import { TemplateRenderer } from './TemplateRenderer'
import { templates } from './registry'

const WANTED = [
  'My whole summary', 'Lead Engineer', 'Acme Corp', 'About this job', 'Duty one', 'Duty five', 'Fifth job', 'M.Sc. Physics', 'Uni Chennai',
  'Project Apollo', 'Went to the moon', 'Skill 1', 'Skill 12', 'Cert Alpha', 'Trophy 2020', 'Consulting', 'Speaks Tamil',
  'owner@example.com', '+91 98765 43210', 'Chennai, India',
]

const mode = (templateKey: string) =>
  makeMode({
    id: 'm',
    modeName: 'Dev',
    templateKey,
    summary: 'My whole summary',
    skills: Array.from({ length: 12 }, (_, i) => ({ name: `Skill ${i + 1}` })),
    workExperiences: [
      { title: 'Lead Engineer', company: 'Acme Corp', isCurrent: true, startDate: '2020-01-01', description: 'About this job', responsibilities: 'Duty one\nDuty two\nDuty three\nDuty four\nDuty five' },
      ...['Second', 'Third', 'Fourth', 'Fifth'].map((n) => ({ title: `${n} job`, company: 'Other', isCurrent: false })),
    ],
    educations: [{ degree: 'M.Sc. Physics', institution: 'Uni Chennai' }],
    projects: [{ title: 'Project Apollo', description: 'Went to the moon' }],
    certifications: [{ name: 'Cert Alpha', issuer: 'Board' }],
    achievements: [{ title: 'Trophy 2020' }],
    services: [{ name: 'Consulting' }],
    customSections: [{ title: 'Languages', content: 'Speaks Tamil' }],
  })

describe('The full profile is complete in every design', () => {
  it.each(templates.map((t) => [t.key, t] as const))('%s', async (key, t) => {
    const props = { fullName: 'Harish Baskar', photoUrl: null, permanentUrl: 'https://prolink.example/p/harish', mode: mode(key) }
    const { container } = render(
      <MemoryRouter>
        {t.fullPage ? (
          <>
            <TemplateRenderer {...props} />
            <RemainingSections {...props} />
          </>
        ) : (
          <ProfileCard {...props} />
        )}
      </MemoryRouter>,
    )
    await waitFor(() => expect(container.querySelector('[aria-busy]')).toBeNull())
    const text = container.textContent!.replace(/\u00a0/g, ' ')
    expect(WANTED.filter((w) => !text.includes(w))).toEqual([])
    // … and no part twice (a long list simply takes several stories)
    if (key === 'story-profile') return
    const headings = [...container.querySelectorAll('h2')].map((h) => h.textContent!.trim().toLowerCase())
    expect(headings.filter((h, i) => headings.indexOf(h) !== i)).toEqual([])
  })
})
