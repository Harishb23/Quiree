import { render, screen, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { PublicMode } from '../types/api'
import { TemplateRenderer, templates } from '.'

const fullMode: PublicMode = {
  id: 'mode-1',
  modeName: 'Executive',
  modeType: 'Consultant',
  designation: 'Managing Director',
  companyName: 'Meridian',
  summary: 'Helps founders scale. Twenty years of operating experience.',
  businessName: 'Meridian Advisory',
  industry: 'Consulting',
  businessDescription: 'Advisory for scaling companies.',
  companyWebsite: null,
  gitHubUrl: null,
  templateKey: 'executive-elite',
  contact: { email: 'asha@example.com', phone: '+91 98765 43210', location: 'Chennai, India', website: 'https://asha.dev' },
  skills: [{ name: 'Strategy', category: null, level: 90 }],
  workExperiences: [{ title: 'Managing Director', company: 'Meridian', startDate: '2015-01-01', endDate: null, isCurrent: true, description: 'Leads the firm.' }],
  educations: [{ degree: 'MBA', institution: 'IIM A', startYear: 2008, endYear: 2010 }],
  projects: [{ title: 'Fleetwise IPO', role: 'Advisor', description: 'IPO readiness.', outcome: 'Listed', url: 'https://example.com/p' }],
  achievements: [{ title: 'Forty under 40' }],
  certifications: [],
  services: [{ name: 'Board advisory', description: 'Governance' }],
  customSections: [{ title: 'Testimonial — CEO', content: 'Brilliant partner.' }],
  socialLinks: [
    { platform: 'LinkedIn', url: 'https://linkedin.com/in/asha' },
    { platform: 'Twitter', url: 'javascript:alert(1)' },
  ],
  appearance: null,
}

const base = { fullName: 'Asha Verma', photoUrl: null, permanentUrl: 'https://quiree.example/p/asha' }
const fullPage = templates.filter((t) => t.fullPage)

describe('full-page template collection', () => {
  it('has six free + twenty-five premium personal designs', () => {
    expect(fullPage.map((t) => t.key)).toEqual([
      'minimal-personal',
      'professional-profile',
      'basic-business',
      'social-profile',
      'simple-portfolio',
      'contact-card',
      'executive-elite',
      'creator-studio',
      'portfolio-pro',
      'luxury-personal',
      'signature-card',
      'story-profile',
      'boarding-pass',
      'cover-story',
      'vinyl',
      'night-sky',
      'travel-journal',
      'bento-board',
      'blueprint',
      'career-metro',
      'hello-chat',
      'movie-premiere',
      'grand-timepiece',
      'royal-card',
      'sealed-letter',
      'neon-nights',
      'the-summit',
      'player-one',
      'through-the-lens',
      'comic-hero',
      'art-gallery',
    ])
  })
})

describe.each(fullPage.map((t) => [t.key] as const))('%s', (key) => {
  it('renders the name, safe contact actions and viewer actions from shared profile data', async () => {
    const { container } = render(
      <TemplateRenderer {...base} templateKey={key} mode={{ ...fullMode, templateKey: key }} actions={<button type="button">Save Contact</button>} />,
    )
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument())
    expect(container.textContent).toMatch(/Asha|Meridian/)
    expect(screen.getByRole('button', { name: 'Save Contact' })).toBeInTheDocument()
    expect(container.querySelector('a[href="tel:+919876543210"]')).not.toBeNull()
    expect(container.querySelector('a[href^="https://wa.me/"]')).not.toBeNull()
    const hrefs = [...container.querySelectorAll('a')].map((a) => a.getAttribute('href') ?? '')
    expect(hrefs.some((h) => h.toLowerCase().startsWith('javascript:'))).toBe(false)
  })

  it('respects hidden sections and never shows empty ones', async () => {
    const { container } = render(
      <TemplateRenderer
        {...base}
        templateKey={key}
        mode={{
          ...fullMode,
          templateKey: key,
          services: [],
          projects: [],
          achievements: [],
          customSections: [],
          workExperiences: [],
          appearance: { hiddenSections: ['contact', 'social', 'skills'] },
        }}
      />,
    )
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument())
    expect(container.querySelector('a[href^="tel:"]')).toBeNull()
    expect(container.querySelector('a[href^="https://linkedin.com"]')).toBeNull()
    expect(container.textContent).not.toContain('Board advisory')
    expect(container.textContent).not.toContain('Strategy')
  })

  it('applies the shared customisation (colours and font) as CSS variables', async () => {
    const { container } = render(
      <TemplateRenderer {...base} templateKey={key} mode={{ ...fullMode, templateKey: key, appearance: { primaryColor: '#123456', fontFamily: 'playfair' } }} />,
    )
    await waitFor(() => expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument())
    const styled = container.querySelector<HTMLElement>('[style*="--tp-primary"]')
    expect(styled?.style.getPropertyValue('--tp-primary')).toBe('#123456')
    expect(styled?.style.getPropertyValue('--tp-font')).toContain('Playfair')
  })
})
