// Marketing copy for the public website. Edit here rather than inside page components.

export const hero = {
  pill: 'Personal & Business Digital Profiles',
  titleStart: 'Your Identity. Your Business.',
  titleEnd: 'One QR Code.',
  subtitle:
    'Build a polished personal profile for every professional role, or a page for your business, then share it all through one permanent QR code that never needs reprinting.',
  personalPoint: 'Personal — resume-quality profiles, social links and a one-tap contact card.',
  businessPoint: 'Business — products, services, offers, location and customer enquiries on one page.',
}

export const aboutTeaser = {
  eyebrow: 'About Us',
  title: 'Built for people who wear more than one hat',
  body: [
    'Today’s professionals are developers by day, consultants on weekends and founders at heart. Paper cards and single-purpose profiles force you to pick one story.',
    'We built a platform where every role gets its own complete, resume-quality profile — and all of them live behind one permanent link and one QR code that never changes.',
  ],
}

export interface FeatureItem {
  icon:
    | 'layers'
    | 'qr'
    | 'contact'
    | 'smartphone'
    | 'palette'
    | 'memory'
    | 'shield'
    | 'lock'
  title: string
  description: string
}

export const features: FeatureItem[] = [
  {
    icon: 'layers',
    title: 'A card for every role',
    description: 'Developer, consultant, founder: make a card for each side of your work, all in one account, each with its own content and look.',
  },
  {
    icon: 'qr',
    title: 'Single QR Code',
    description: 'One permanent code links to everything you publish. Edit freely — the printed QR keeps working.',
  },
  {
    icon: 'contact',
    title: 'Save Contact (vCard)',
    description: 'Visitors save your name, number, email and profile link to their phone in a single tap.',
  },
  {
    icon: 'smartphone',
    title: 'Add to Home Screen',
    description: 'Visitors can pin your profile to their phone like an app, so you’re always one tap away.',
  },
  {
    icon: 'palette',
    title: '10 Premium Designs',
    description: 'Pick a different look for every one of your cards.',
  },
  {
    icon: 'memory',
    title: 'Remembers the Choice',
    description: 'People who come back see the card they chose last time, on the same browser and device.',
  },
  {
    icon: 'shield',
    title: 'Secure Payments',
    description: 'Razorpay checkout with server-side signature verification before any plan is activated.',
  },
  {
    icon: 'lock',
    title: 'Privacy Controls',
    description: 'Show or hide each card, or make your whole profile private with a single switch.',
  },
]

export const steps = [
  {
    title: 'Create Your Profile',
    description: 'Add your details and make one or more cards.',
  },
  {
    title: 'Choose a Design',
    description: 'Every card can have its own design.',
  },
  {
    title: 'Share Your QR',
    description: 'Use a single, permanent QR code to share all your profiles.',
  },
]

export const viewerFlow = [
  { title: 'Scan', description: 'The viewer scans your permanent QR code with any camera.' },
  { title: 'Open', description: 'Your public profile opens instantly — no sign-up or login.' },
  { title: 'Choose', description: 'They see your first card, or pick the ones that interest them.' },
  { title: 'Save', description: 'One tap saves your contact card or adds your profile to their home screen.' },
]

export const honestNotes = [
  'The chosen card is remembered in the visitor’s browser. It works on the same browser and device; a different phone or browser starts fresh.',
  'Add to Home Screen depends on the browser. Android browsers can show an install prompt; on iPhone, viewers use Safari’s Share → Add to Home Screen.',
  'Saving a contact opens a standard .vcf file. The viewer confirms the save in their contacts app.',
]

export const vision = {
  vision:
    'A world where every professional can present the right side of themselves to the right audience — instantly, beautifully and on their own terms.',
  mission:
    'To give individuals and businesses a single, permanent digital identity that adapts to every role they play, replacing outdated paper cards and fragmented profiles.',
}

export const values = [
  { title: 'Ownership', description: 'Your data, your cards, your rules. Publish only what you choose.' },
  { title: 'Permanence', description: 'Links and QR codes you share today keep working tomorrow.' },
  { title: 'Craft', description: 'Every design is made to look like a complete, premium resume.' },
  { title: 'Trust', description: 'Secure authentication, verified payments and privacy by default.' },
]

// TODO(client): replace with real founder details (name, title, bio, photo).
export const founder = {
  name: 'Founder Name',
  title: 'Founder & CEO',
  bio: [
    'Our founder started this platform after years of juggling multiple professional roles and realising that no single card or profile could tell the whole story.',
    'The vision is simple: one identity, many roles — shared through a single QR code that never changes.',
  ],
  quote: 'Your professional identity should adapt to you — not the other way around.',
}

// TODO(client): replace with real company contact details.
export const company = {
  email: 'hello@yourdomain.com',
  phone: '+91 00000 00000',
  address: 'Your Office Address, City, India',
  hours: 'Mon – Fri, 10:00 AM – 6:00 PM IST',
}

/** The app leaves out details that haven't been filled in above; they appear once the real ones are there. */
export const isPlaceholder = (value: string) => /yourdomain|00000 00000|^Your Office|^Founder Name/.test(value)

export const pricingFaq = [
  {
    q: 'Is there a free plan?',
    a: 'Yes. The Free plan lets you make cards, use the essential designs and share your permanent QR code at no cost.',
  },
  {
    q: 'Will my QR code change if I upgrade or downgrade?',
    a: 'Never. Your QR code and your link stay the same with every plan.',
  },
  {
    q: 'How are payments processed?',
    a: 'Payments are handled by Razorpay. Your plan is activated only after our server verifies the payment signature.',
  },
  {
    q: 'What happens when my plan expires?',
    a: 'Your existing profiles stay online. You can keep using them, but making extra cards or choosing premium designs requires an active plan.',
  },
  {
    q: 'Can I renew early?',
    a: 'Yes. Renewing while a plan is active adds the new period after your current expiry date, so you never lose days.',
  },
]

