import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import TemplatesPage, { filterTemplates } from './TemplatesPage'
import { modesApi, templatesApi } from '../../api/endpoints'
import { businessApi } from '../../api/businessApi'
import type { ModeSummary, TemplateInfo } from '../../types/api'

vi.mock('../../api/endpoints', () => ({
  templatesApi: { list: vi.fn(), get: vi.fn(), assignToBusiness: vi.fn() },
  modesApi: { list: vi.fn(), preview: vi.fn(), assignTemplate: vi.fn(), get: vi.fn() },
  subscriptionApi: { status: vi.fn().mockRejectedValue(new Error('n/a')) },
}))
vi.mock('../../api/businessApi', () => ({ businessApi: { mine: vi.fn(), preview: vi.fn() } }))
const account = vi.hoisted(() => ({ type: 'Personal' }))
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { accountType: account.type, role: 'User' } }) }))
// Thumbnails are covered by template tests; keep this suite fast.
vi.mock('../../components/templates/TemplateLivePreview', () => ({ TemplateThumb: () => null, TemplateLivePreview: () => <div>live preview</div> }))

const T = (id: number, key: string, name: string, tier: 'Free' | 'Pro' | 'Business', category: TemplateInfo['category'], locked = false, audience: 'Personal' | 'Business' = 'Personal'): TemplateInfo => ({
  id,
  key,
  name,
  description: `${name} description`,
  isPremium: tier !== 'Free',
  isLocked: locked,
  requiredTier: tier,
  category,
  audience,
  features: ['Contact buttons'],
})

const catalogue = [
  T(11, 'minimal-personal', 'Minimal Personal', 'Free', 'personal'),
  T(15, 'simple-portfolio', 'Simple Portfolio', 'Free', 'portfolio'),
  T(17, 'executive-elite', 'Executive Elite', 'Pro', 'professional', true),
  T(13, 'basic-business', 'Basic Business Profile', 'Free', 'business'),
  T(22, 'restaurant-pro', 'Restaurant Pro', 'Business', 'restaurant', true, 'Business'),
]

const mode: ModeSummary = {
  id: 'm1',
  modeName: 'Developer',
  modeType: 'Developer',
  designation: null,
  companyName: null,
  isPublished: true,
  isDefault: true,
  sortOrder: 0,
  templateId: 11,
  templateKey: 'minimal-personal',
  templateName: 'Minimal Personal',
  updatedAt: '',
}

function renderPage() {
  return render(
    <MemoryRouter>
      <TemplatesPage />
    </MemoryRouter>,
  )
}

describe('filterTemplates', () => {
  it('filters by free / premium / category and search text', () => {
    expect(filterTemplates(catalogue, 'free', '').map((t) => t.key)).toEqual(['minimal-personal', 'simple-portfolio', 'basic-business'])
    expect(filterTemplates(catalogue, 'premium', '').map((t) => t.key)).toEqual(['executive-elite', 'restaurant-pro'])
    expect(filterTemplates(catalogue, 'restaurant', '').map((t) => t.key)).toEqual(['restaurant-pro'])
    expect(filterTemplates(catalogue, 'all', 'portfolio').map((t) => t.key)).toEqual(['simple-portfolio'])
  })
})

describe('Template marketplace', () => {
  beforeEach(() => {
    account.type = 'Personal'
    vi.mocked(businessApi.mine).mockResolvedValue([])
    vi.mocked(templatesApi.list).mockResolvedValue(catalogue)
    vi.mocked(modesApi.list).mockResolvedValue([mode])
    vi.mocked(modesApi.preview).mockRejectedValue(new Error('no preview'))
    vi.mocked(modesApi.assignTemplate).mockReset()
  })

  it('shows the heading, the templates, badges and category filters', async () => {
    renderPage()
    expect(screen.getByRole('heading', { name: 'Create Your Digital Identity' })).toBeInTheDocument()
    expect(screen.getByText('Choose a design that represents your personality, profession, and business.')).toBeInTheDocument()
    expect(await screen.findByRole('heading', { name: 'Executive Elite' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(3)

    await userEvent.click(screen.getByRole('tab', { name: /^Premium/ }))
    expect(screen.getAllByRole('article')).toHaveLength(1)
    await userEvent.click(screen.getByRole('tab', { name: /^Portfolio/ }))
    expect(screen.getAllByRole('article')).toHaveLength(1)
  })

  it('a personal account sees no business templates or categories', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Executive Elite' })
    expect(screen.queryByRole('heading', { name: 'Restaurant Pro' })).toBeNull()
    expect(screen.queryByRole('heading', { name: 'Basic Business Profile' })).toBeNull()
    expect(screen.queryByRole('tab', { name: /Restaurant|Business/ })).toBeNull()
  })

  it('a business account sees only business templates', async () => {
    account.type = 'Business'
    renderPage()
    expect(await screen.findByRole('heading', { name: 'Restaurant Pro' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('tab', { name: /^Restaurant/ })).toBeInTheDocument()
    expect(screen.queryByRole('tab', { name: /Personal|Portfolio|Professional|Free/ })).toBeNull()
  })

  it('search with no results shows an empty state', async () => {
    renderPage()
    await screen.findByRole('heading', { name: 'Executive Elite' })
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search templates' }), 'zzz')
    expect(screen.getByText('No templates match')).toBeInTheDocument()
  })

  it('a free template is applied to the selected mode', async () => {
    vi.mocked(modesApi.assignTemplate).mockResolvedValue({ ...mode, templateId: 15, templateKey: 'simple-portfolio' })
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Simple Portfolio' })).closest('article')!
    await userEvent.click(within(card).getByRole('button', { name: 'Use Template' }))
    expect(modesApi.assignTemplate).toHaveBeenCalledWith('m1', 15)
    await waitFor(() => expect(within(card).getByRole('button', { name: 'Selected' })).toBeDisabled())
  })

  it('a locked premium template opens the upgrade modal instead of calling the API', async () => {
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Executive Elite' })).closest('article')!
    await userEvent.click(within(card).getByRole('button', { name: 'Unlock with Pro' }))
    expect(modesApi.assignTemplate).not.toHaveBeenCalled()
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByText('Unlock Your Premium Digital Identity')).toBeInTheDocument()
    expect(within(dialog).getByText('Upgrade your plan to access exclusive templates and advanced features.')).toBeInTheDocument()
    expect(within(dialog).getByRole('link', { name: 'View Subscription Plans' })).toHaveAttribute('href', '/dashboard/subscription?plan=pro')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Maybe Later' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('if the server refuses (402) the upgrade modal is shown — never an error page', async () => {
    const err = Object.assign(new Error('402'), { isAxiosError: true, response: { status: 402, data: {} } })
    vi.mocked(modesApi.assignTemplate).mockRejectedValue(err)
    vi.mocked(templatesApi.list).mockResolvedValue([{ ...catalogue[2]!, isLocked: false }])
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Executive Elite' })).closest('article')!
    await userEvent.click(within(card).getByRole('button', { name: 'Use Template' }))
    expect(await screen.findByText('Unlock Your Premium Digital Identity')).toBeInTheDocument()
  })

  it('live preview opens with mobile / desktop switching', async () => {
    renderPage()
    const card = (await screen.findByRole('heading', { name: 'Minimal Personal' })).closest('article')!
    await userEvent.click(within(card).getByRole('button', { name: 'Live Preview' }))
    const dialog = await screen.findByRole('dialog')
    expect(within(dialog).getByRole('tab', { name: /Mobile/ })).toHaveAttribute('aria-selected', 'true')
    await userEvent.click(within(dialog).getByRole('tab', { name: /Desktop/ }))
    expect(within(dialog).getByRole('tab', { name: /Desktop/ })).toHaveAttribute('aria-selected', 'true')
  })
})
