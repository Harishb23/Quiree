import { Camera, CircleDot, Clock, FileText, Globe, Image, Images, Layers, Link, Mail, MapPin, Package, Phone, Rocket, Store, type LucideIcon } from '@/components/ui/icons'
import type { Profile } from '@/types/api'

export interface NextStep {
  icon: LucideIcon
  title: string
  /** What it is good for. */
  text?: string
  href: string
  /** Leads to one of the tabs instead of a page on top. */
  tab?: boolean
}

export interface Progress {
  steps: NextStep[]
  done: number
  total: number
}

const has = (text: string | null | undefined) => !!text?.trim()

/** What is still missing from someone's profile, the most useful first. The server counts the same eight things. */
export function profileProgress(p: Profile, cards: number): Progress {
  const field = (name: string) => `/personal/profile?focus=${name}`
  const checks: [boolean, NextStep][] = [
    [cards > 0, { icon: Layers, title: 'Make your first card', text: 'Pick a design and fill in your details.', href: '/personal/mode/new' }],
    [has(p.photoUrl), { icon: Camera, title: 'Add your photo', text: 'People recognise you at once.', href: field('photo') }],
    [has(p.mobile), { icon: Phone, title: 'Add your phone number', text: 'For the Call and WhatsApp buttons.', href: field('mobile') }],
    [has(p.email), { icon: Mail, title: 'Add your email address', text: 'For the Email button.', href: field('email') }],
    [has(p.summary), { icon: FileText, title: 'Say a few words about yourself', text: 'Two sentences are enough.', href: field('summary') }],
    [has(p.location), { icon: MapPin, title: 'Add your city', text: 'So people know where you work.', href: field('location') }],
    [p.socialLinks.length > 0, { icon: Link, title: 'Add a social link', text: 'LinkedIn, Instagram, WhatsApp…', href: field('links') }],
  ]
  const steps = checks.filter(([done]) => !done).map(([, step]) => step)
  // The name is the eighth. It is always there: nobody can sign up without one.
  const total = checks.length + 1
  return { steps, done: total - steps.length, total }
}

const SHOP_TOTAL = 10

/** What the server says is missing from a shop page, with the place to add it. */
export function shopProgress(missing: string[], base: string): Progress {
  const form = (step: number) => `${base}/profile?step=${step}`
  const known: Record<string, NextStep> = {
    'Business logo': { icon: Image, title: 'Add your logo', text: 'It’s on your page and on your QR code.', href: form(1) },
    'Cover image': { icon: Images, title: 'Add a cover picture', text: 'The big picture at the top of your page.', href: form(1) },
    'Business description': { icon: FileText, title: 'Describe what you offer', text: 'Two or three sentences are enough.', href: form(1) },
    'Phone or WhatsApp': { icon: Phone, title: 'Add a phone or WhatsApp number', text: 'Customers reach you with one tap.', href: form(1) },
    Address: { icon: MapPin, title: 'Add your address', text: 'So customers find the way to you.', href: form(2) },
    'Opening hours': { icon: Clock, title: 'Add your opening hours', text: 'So customers know when to come.', href: form(3) },
    'Website or social links': { icon: Globe, title: 'Add your website or a social link', text: 'Instagram, Facebook, your own site…', href: form(4) },
    'At least one product or service': { icon: Package, title: 'Add a product or service', text: 'With a picture and a price.', href: `${base}/catalogue?view=products`, tab: true },
    'Gallery photos': { icon: Store, title: 'Add photos of your shop', text: 'Show customers what to expect.', href: `${base}/catalogue?view=gallery`, tab: true },
    'Publish your profile': { icon: Rocket, title: 'Put your page online', text: 'Until then only you can see it.', href: form(5) },
  }
  return {
    steps: missing.map((label) => known[label] ?? { icon: CircleDot, title: label, href: `${base}/profile` }),
    done: Math.max(0, SHOP_TOTAL - missing.length),
    total: SHOP_TOTAL,
  }
}
