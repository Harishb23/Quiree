import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import SubscriptionPage from './SubscriptionPage'
import { subscriptionApi } from '../../api/endpoints'
import { openRazorpayCheckout } from '../../lib/razorpay'
import type { Plan, SubscriptionStatusInfo } from '../../types/api'
import { groupPlans, yearlySaving } from '../../components/subscription/plans'
import { hasFeature, tierOf } from '../../lib/entitlements'

vi.mock('../../api/endpoints', () => ({
  subscriptionApi: {
    status: vi.fn(),
    plans: vi.fn(),
    payments: vi.fn(),
    quote: vi.fn(),
    createOrder: vi.fn(),
    verify: vi.fn(),
    cancel: vi.fn(),
    checkoutFailed: vi.fn(),
  },
}))
vi.mock('../../lib/razorpay', () => ({ openRazorpayCheckout: vi.fn() }))
vi.mock('../../context/AuthContext', () => ({ useAuth: () => ({ user: { fullName: 'Harish', email: 'h@example.com' } }) }))

const P = (id: number, code: string, name: string, tier: Plan['tier'], interval: Plan['billingInterval'], paise: number): Plan => ({
  id,
  code,
  name,
  description: `${name} plan`,
  priceInPaise: paise,
  chargeInPaise: paise,
  currency: 'INR',
  durationDays: interval === 'Yearly' ? 365 : interval === 'Monthly' ? 30 : 0,
  maxModes: tier === 'Free' ? 2 : 10,
  allowsPremiumTemplates: tier !== 'Free',
  tier,
  billingInterval: interval,
  maxBusinesses: tier === 'Business' ? 5 : 1,
  features: tier === 'Free' ? ['basic_qr'] : ['basic_qr', 'advanced_customization', 'profile_analytics'],
  highlights: [`${tier} highlight`],
  isFeatured: code === 'pro-monthly',
})

const plans = [
  P(1, 'free', 'Free', 'Free', 'None', 0),
  P(2, 'pro-monthly', 'Pro Monthly', 'Pro', 'Monthly', 29900),
  P(3, 'pro-yearly', 'Pro Yearly', 'Pro', 'Yearly', 299000),
  P(4, 'business-monthly', 'Business Monthly', 'Business', 'Monthly', 59900),
  P(5, 'business-yearly', 'Business Yearly', 'Business', 'Yearly', 599000),
]

const free: SubscriptionStatusInfo = {
  entitlements: { planCode: 'free', planName: 'Free', maxModes: 2, allowsPremiumTemplates: false, isPaid: false, expiresAt: null, tier: 'Free', features: ['basic_qr'] },
  subscriptionId: null,
  status: null,
  startsAt: null,
  expiresAt: null,
  daysRemaining: null,
  displayStatus: 'Free',
}
const pro: SubscriptionStatusInfo = {
  ...free,
  entitlements: { ...free.entitlements, planCode: 'pro-monthly', planName: 'Pro Monthly', isPaid: true, tier: 'Pro', allowsPremiumTemplates: true, features: ['advanced_customization'] },
  status: 'Active',
  expiresAt: '2027-01-14T00:00:00Z',
  renewalDate: '2027-01-14T00:00:00Z',
  daysRemaining: 30,
  displayStatus: 'Active',
}

const renderPage = () =>
  render(
    <MemoryRouter>
      <SubscriptionPage />
    </MemoryRouter>,
  )

describe('plan helpers', () => {
  it('groups configured plans by tier and computes the yearly saving', () => {
    const groups = groupPlans(plans)
    expect(groups.map((g) => g.tier)).toEqual(['Free', 'Pro', 'Business'])
    expect(yearlySaving(groups[1]!)).toBe(17)
  })
  it('entitlement helpers read tier and features (UI only)', () => {
    expect(tierOf(free.entitlements)).toBe('Free')
    expect(tierOf({ ...free.entitlements, allFeaturesUnlocked: true })).toBe('Business')
    expect(hasFeature(pro.entitlements, 'advanced_customization')).toBe(true)
    expect(hasFeature(free.entitlements, 'advanced_customization')).toBe(false)
  })
})

describe('Subscription page', () => {
  beforeEach(() => {
    vi.mocked(subscriptionApi.status).mockResolvedValue(free)
    vi.mocked(subscriptionApi.plans).mockResolvedValue(plans)
    vi.mocked(subscriptionApi.payments).mockResolvedValue([])
    vi.mocked(subscriptionApi.verify).mockReset()
    vi.mocked(subscriptionApi.checkoutFailed).mockReset()
  })

  it('renders plans from the API with monthly / yearly pricing and a comparison table', async () => {
    renderPage()
    expect(await screen.findByText('₹299')).toBeInTheDocument()
    expect(screen.getByText('₹599')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('radio', { name: /Yearly/ }))
    expect(screen.getByText('₹2,990')).toBeInTheDocument()
    expect(screen.getAllByText('Save 17%').length).toBeGreaterThan(0)
    expect(screen.getByRole('table')).toBeInTheDocument()
    expect(screen.getByText('No payments yet')).toBeInTheDocument()
  })

  it('checkout: quote → Razorpay → server verification → confirmation', async () => {
    vi.mocked(subscriptionApi.quote).mockResolvedValue({ planId: 2, planName: 'Pro Monthly', amountInPaise: 29900, currency: 'INR', purpose: 'new', startsAt: '2026-12-14', expiresAt: '2027-01-13', bonusDays: 0, message: 'Pro Monthly is active immediately.' })
    vi.mocked(subscriptionApi.createOrder).mockResolvedValue({ orderId: 'order_1', amount: 29900, currency: 'INR', keyId: 'rzp', planName: 'Pro Monthly', customerName: 'H', customerEmail: 'h@example.com' })
    vi.mocked(openRazorpayCheckout).mockResolvedValue({ razorpayOrderId: 'order_1', razorpayPaymentId: 'pay_1', razorpaySignature: 'sig' })
    vi.mocked(subscriptionApi.verify).mockResolvedValue(pro)
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade to Pro' }))
    const dialog = await screen.findByRole('dialog')
    expect(await within(dialog).findByText('Pro Monthly is active immediately.')).toBeInTheDocument()
    await userEvent.click(within(dialog).getByRole('button', { name: /Pay ₹299 securely/ }))
    await waitFor(() => expect(subscriptionApi.verify).toHaveBeenCalledWith({ razorpayOrderId: 'order_1', razorpayPaymentId: 'pay_1', razorpaySignature: 'sig' }))
    expect(await screen.findByText(/Payment verified/)).toBeInTheDocument()
  })

  it('a closed checkout is reported and nothing is activated', async () => {
    vi.mocked(subscriptionApi.quote).mockResolvedValue({ planId: 2, planName: 'Pro Monthly', amountInPaise: 29900, currency: 'INR', purpose: 'new', startsAt: '', expiresAt: '', bonusDays: 0, message: 'ok' })
    vi.mocked(subscriptionApi.createOrder).mockResolvedValue({ orderId: 'order_2', amount: 29900, currency: 'INR', keyId: 'rzp', planName: 'Pro Monthly', customerName: 'H', customerEmail: 'h@example.com' })
    vi.mocked(openRazorpayCheckout).mockRejectedValue(new Error('Payment cancelled.'))
    renderPage()
    await userEvent.click(await screen.findByRole('button', { name: 'Upgrade to Pro' }))
    await userEvent.click(await screen.findByRole('button', { name: /Pay ₹299 securely/ }))
    expect(await screen.findByText(/you have not been charged/)).toBeInTheDocument()
    expect(subscriptionApi.checkoutFailed).toHaveBeenCalledWith('order_2', 'Payment cancelled.')
    expect(subscriptionApi.verify).not.toHaveBeenCalled()
  })

  it('a paid user can cancel renewal and keeps access until the end of the period', async () => {
    vi.mocked(subscriptionApi.status).mockResolvedValue(pro)
    vi.mocked(subscriptionApi.cancel).mockResolvedValue({ ...pro, displayStatus: 'Cancelled', cancelledAt: '2026-12-14' })
    renderPage()
    expect(await screen.findByText('Renew plan')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Cancel renewal' }))
    const dialog = await screen.findByRole('dialog')
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel renewal' }))
    expect(await screen.findByText(/It won’t renew/)).toBeInTheDocument()
  })
})
