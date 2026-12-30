/**
 * DEMO CONTENT FOR TEMPLATE PREVIEWS ONLY (marketplace thumbnails when the viewer has no profile yet,
 * signed-out showcase). Real profiles always render data from the backend API.
 */
import type { PublicMode, TemplateCategory } from '@/types/api'
import type { PublicBusiness } from '@/types/business'
import { sampleModes, sampleOwner } from '@/content/sampleProfile'

export { sampleOwner }

const contact = { email: 'hello@example.com', phone: '+91 90000 00000', location: 'Chennai, India', website: 'https://example.com' }

const executive: PublicMode = {
  ...sampleModes[0]!,
  id: 'demo-exec',
  modeName: 'Executive',
  modeType: 'Consultant',
  designation: 'Founder & Managing Director',
  companyName: 'Meridian Advisory',
  summary:
    'I help founders and boards turn ambitious strategy into durable growth — 15 years across fintech, logistics and consumer brands in India and the Gulf.',
  contact,
  services: [
    { name: 'Board advisory', description: 'Governance, growth strategy and capital planning for scaling companies.' },
    { name: 'Turnaround leadership', description: 'Interim leadership to stabilise operations and margins.' },
    { name: 'Market entry', description: 'GCC and South-Asia expansion playbooks.' },
  ],
  achievements: [
    { title: 'Forbes India 40 Under 40', description: 'Recognised for building two category leaders.', date: '2023-01-01' },
    { title: 'Scaled Meridian to ₹400 Cr AUM', description: 'Advisory and portfolio companies combined.', date: '2024-06-01' },
  ],
  projects: [
    { title: 'Fleetwise IPO readiness', role: 'Lead advisor', outcome: 'Listed on NSE Emerge with 3.2× oversubscription.' },
    { title: 'Swiftpay GCC launch', role: 'Interim COO', outcome: 'Live in 4 markets within 9 months.' },
    { title: 'Kosha retail turnaround', role: 'Board member', outcome: 'EBITDA positive in 6 quarters.' },
  ],
  socialLinks: [
    { platform: 'LinkedIn', url: 'https://linkedin.com/in/example' },
    { platform: 'Twitter', url: 'https://x.com/example' },
    { platform: 'WhatsApp', url: 'https://wa.me/919000000000' },
  ],
}

const creator: PublicMode = {
  ...sampleModes[0]!,
  id: 'demo-creator',
  modeName: 'Creator',
  modeType: 'Marketing',
  designation: 'Food & travel creator',
  companyName: null,
  summary: 'Making 60-second food stories from every corner of India. 1.2M friends across YouTube and Instagram.',
  contact,
  skills: [
    { name: 'Video editing', level: 90 },
    { name: 'Storytelling', level: 95 },
    { name: 'Brand partnerships', level: 80 },
  ],
  services: [{ name: 'Brand collaborations' }, { name: 'Restaurant launches' }, { name: 'UGC videos' }],
  achievements: [{ title: 'YouTube Silver Play Button' }, { title: 'Featured by Zomato' }],
  projects: [
    { title: 'Street Food Sundays', description: 'Weekly series exploring local food streets.', techStack: 'YouTube, Shorts', outcome: '4.6M views this season' },
    { title: 'Chai Trails', description: 'Tea stalls across 12 states.', techStack: 'Instagram Reels' },
    { title: 'Kitchen Hacks', description: 'Quick recipes for hostel kitchens.', techStack: 'Shorts' },
  ],
  socialLinks: [
    { platform: 'YouTube', url: 'https://youtube.com/@example' },
    { platform: 'Instagram', url: 'https://instagram.com/example' },
    { platform: 'Facebook', url: 'https://facebook.com/example' },
    { platform: 'Twitter', url: 'https://x.com/example' },
  ],
}

const designer: PublicMode = {
  ...sampleModes[0]!,
  id: 'demo-design',
  modeName: 'Design',
  modeType: 'General',
  designation: 'Product & brand designer',
  companyName: 'Studio North',
  summary: 'I design calm, useful products and the brands around them. Previously at two YC-backed startups.',
  contact,
  skills: [
    { name: 'Product design', level: 95 },
    { name: 'Design systems', level: 90 },
    { name: 'Brand identity', level: 85 },
    { name: 'Prototyping', level: 80 },
  ],
  projects: [
    { title: 'Tara Health app', role: 'Lead designer', description: 'Redesigned onboarding and care plans for 2M patients.', techStack: 'Figma, Framer', outcome: 'Activation up 31%' },
    { title: 'Kite Payments', role: 'Brand & UI', description: 'Identity and merchant dashboard.', techStack: 'Figma' },
    { title: 'Monsoon Type', role: 'Type design', description: 'Variable display typeface.' },
    { title: 'Okra Studio site', role: 'Web design', description: 'Portfolio for an architecture studio.' },
  ],
  customSections: [
    { title: 'Testimonial — CEO, Tara Health', content: 'One of the rare designers who makes the whole team better. Shipped faster than we planned.' },
  ],
}

const business: PublicMode = {
  ...sampleModes[0]!,
  id: 'demo-biz',
  modeName: 'Business',
  modeType: 'Entrepreneur',
  designation: 'Owner',
  companyName: 'Green Leaf Interiors',
  businessName: 'Green Leaf Interiors',
  industry: 'Interior design',
  businessDescription: 'Modular kitchens, wardrobes and full-home interiors with a 10-year warranty. 450+ homes delivered across Chennai.',
  summary: null,
  contact,
  services: [
    { name: 'Modular kitchens', description: 'Designed, manufactured and installed in 30 days.' },
    { name: 'Wardrobes & storage', description: 'Made-to-measure with soft-close hardware.' },
    { name: 'Full home interiors', description: 'Turnkey design and execution.' },
  ],
  socialLinks: [
    { platform: 'Instagram', url: 'https://instagram.com/example' },
    { platform: 'WhatsApp', url: 'https://wa.me/919000000000' },
  ],
}

/** A realistic demo profile for a template category (marketplace previews). */
export function sampleModeFor(category: TemplateCategory | undefined, key?: string): PublicMode {
  if (key === 'executive-elite' || key === 'luxury-personal' || category === 'professional') return executive
  if (category === 'creator') return creator
  if (category === 'portfolio') return designer
  if (category === 'business' || category === 'corporate') return business
  return { ...sampleModes[0]!, contact, socialLinks: [...sampleModes[0]!.socialLinks, { platform: 'Instagram', url: 'https://instagram.com/example' }, { platform: 'WhatsApp', url: 'https://wa.me/919000000000' }] }
}

const hours = (['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] as const).map((day) => ({
  day,
  isClosed: false,
  opens: '11:00',
  closes: day === 'Friday' || day === 'Saturday' ? '23:30' : '22:30',
}))

const product = (id: string, name: string, description: string, rupees: number, categoryId: string, categoryName: string) => ({
  id,
  name,
  description,
  priceInPaise: rupees * 100,
  discountPriceInPaise: null,
  currency: 'INR',
  stock: 'InStock' as const,
  isFeatured: true,
  categoryId,
  categoryName,
  attributes: [],
  images: [],
})

/** Demo storefront for business template previews. */
export function sampleBusinessFor(key: string): PublicBusiness {
  const restaurant = key === 'restaurant-pro'
  const corporate = key === 'corporate-enterprise'
  return {
    slug: 'demo',
    name: restaurant ? 'Saffron Table' : corporate ? 'Northwind Systems' : 'Green Leaf Interiors',
    categoryName: restaurant ? 'Restaurant & Lounge' : corporate ? 'IT Services' : 'Interior Design',
    categoryIcon: 'store',
    subcategoryName: restaurant ? 'Restaurant & Lounge' : null,
    logoUrl: null,
    coverUrl: null,
    description: restaurant
      ? 'Coastal Indian kitchen and rooftop lounge. Slow-cooked curries, live grills and a Friday brunch everyone talks about.'
      : corporate
        ? 'Northwind builds and runs mission-critical software for banks, insurers and logistics leaders across 9 countries. 1,200 engineers, one standard: it has to work.'
        : 'Modular kitchens, wardrobes and full-home interiors with a 10-year warranty. 450+ homes delivered across Chennai.',
    yearEstablished: corporate ? 2009 : 2016,
    isVerified: true,
    email: 'hello@example.com',
    phone: '+91 90000 00000',
    whatsApp: '+91 90000 00000',
    website: 'https://example.com',
    addressLine1: '12 Marina Road',
    addressLine2: null,
    city: 'Chennai',
    state: 'Tamil Nadu',
    country: 'India',
    postalCode: '600001',
    mapsUrl: null,
    latitude: null,
    longitude: null,
    timeZone: 'Asia/Kolkata',
    workingHours: hours,
    upcomingSpecialHours: [],
    deliveryAvailable: true,
    pickupAvailable: true,
    paymentMethods: [],
    socialLinks: [{ platform: 'Instagram', label: null, url: 'https://instagram.com/example' }] as PublicBusiness['socialLinks'],
    theme: 'classic',
    brandColor: corporate ? '#0B3B75' : '#1D4ED8',
    layout: 'grid',
    featuredSections: ['offers', 'products', 'services', 'gallery', 'reviews', 'info'],
    productCategories: restaurant
      ? [
          { id: 'c1', name: 'Starters', productCount: 3 },
          { id: 'c2', name: 'Mains', productCount: 3 },
          { id: 'c3', name: 'Desserts', productCount: 2 },
        ]
      : [],
    featuredProducts: restaurant
      ? [
          product('p1', 'Edamame', 'Salted or spicy', 300, 'c1', 'Starters'),
          product('p2', 'Coated fries', 'Cajun spice, parmesan', 250, 'c1', 'Starters'),
          product('p3', 'Chicken karaage', 'Lime, spring onion', 450, 'c1', 'Starters'),
          product('p4', 'Malabar prawn curry', 'Coconut, kokum, appam', 690, 'c2', 'Mains'),
        ]
      : corporate
        ? []
        : [product('p1', 'Oak wardrobe', 'Soft-close, 3 door', 85000, 'c1', 'Wardrobes'), product('p2', 'L-shaped kitchen', 'Matte laminate', 240000, 'c1', 'Kitchens')],
    totalProducts: restaurant ? 8 : 2,
    services: corporate
      ? [
          { id: 's1', name: 'Banking platforms', description: 'Core banking modernisation and payments.', priceInPaise: null, priceNote: null, currency: 'INR', durationMinutes: null, imageUrl: null, isFeatured: true },
          { id: 's2', name: 'Cloud & reliability', description: '24×7 SRE for regulated workloads.', priceInPaise: null, priceNote: null, currency: 'INR', durationMinutes: null, imageUrl: null, isFeatured: true },
          { id: 's3', name: 'Data & AI', description: 'Risk models and analytics platforms.', priceInPaise: null, priceNote: null, currency: 'INR', durationMinutes: null, imageUrl: null, isFeatured: false },
        ]
      : restaurant
        ? []
        : [
            { id: 's1', name: 'Design consultation', description: '3D designs and a fixed quote in 48 hours.', priceInPaise: 0, priceNote: 'Free', currency: 'INR', durationMinutes: 60, imageUrl: null, isFeatured: true },
            { id: 's2', name: 'Modular kitchen', description: 'Installed in 30 days.', priceInPaise: 15000000, priceNote: null, currency: 'INR', durationMinutes: null, imageUrl: null, isFeatured: true },
          ],
    offers: restaurant
      ? [
          { id: 'o1', title: 'Friday Night Brunch', description: 'Unlimited coastal bites, live grill and DJ. Starting ₹1,999.', discountPercent: null, discountAmountInPaise: null, bannerUrl: null, endDate: null, isFeatured: true },
          { id: 'o2', title: 'Weekday lunch thali', description: '20% off 12–3 pm, Mon–Thu.', discountPercent: 20, discountAmountInPaise: null, bannerUrl: null, endDate: null, isFeatured: false },
        ]
      : [],
    gallery: [],
    reviews: [],
    rating: { average: 4.7, count: 212, distribution: [2, 3, 10, 40, 157] },
    publicUrl: 'https://example.com/business/demo',
    isPreview: true,
    templateKey: key,
  }
}
