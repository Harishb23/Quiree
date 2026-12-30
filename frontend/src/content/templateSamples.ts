/**
 * DEMO CONTENT FOR TEMPLATE PREVIEWS ONLY (marketplace thumbnails when the viewer has no profile yet,
 * signed-out showcase). Real profiles always render data from the backend API.
 */
import type { PublicMode, TemplateCategory } from '../types/api'
import type { PublicBusiness } from '../types/business'
import { categoryPhotos, samplePhotos } from './photos'
import { sampleModes, sampleOwner } from './sampleProfile'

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

const PLAIN = ['movie-premiere', 'sealed-letter', 'neon-nights', 'the-summit', 'player-one', 'comic-hero']

/** A realistic demo profile for a template category (marketplace previews). */
export function sampleModeFor(category: TemplateCategory | undefined, key?: string): PublicMode {
  if (key === 'cover-story' || key === 'grand-timepiece' || key === 'royal-card') return executive
  if (key === 'vinyl' || key === 'travel-journal' || key === 'through-the-lens') return creator
  if (key === 'bento-board' || key === 'art-gallery') return designer
  if (key === 'night-sky' || key === 'blueprint' || key === 'career-metro' || key === 'hello-chat' || PLAIN.includes(key ?? '')) category = undefined
  if (key === 'executive-elite' || key === 'luxury-personal' || key === 'signature-card' || category === 'professional') return executive
  if (key === 'story-profile' || category === 'creator') return creator
  if (key === 'boarding-pass' || category === 'portfolio') return designer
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

type Goods = [name: string, rupees: number, text?: string]
interface Shop {
  name: string
  category: string
  about: string
  photo?: string
  since: number
  products?: Goods[]
  /** Name, price, text, minutes. */
  services?: [...Goods, number?][]
  offer?: [title: string, percent: number]
  groups?: [name: string, count: number][]
  opens?: string
  closes?: string
}

/** One fitting example for each design that is made for a certain trade. */
const shops: Record<string, Shop> = {
  'morning-bakery': {
    name: 'Golden Crust', category: 'Bakery & Café', since: 2014, photo: categoryPhotos.bakeries, opens: '07:00', closes: '21:00',
    about: 'Bread, rolls and cakes from our own oven, baked from five in the morning. Take a seat at the window with a filter coffee.',
    products: [['Butter croissant', 90], ['Country sourdough', 220], ['Cinnamon roll', 110], ['Filter coffee', 60]],
  },
  lookbook: {
    name: 'Noor', category: 'Fashion Boutique', since: 2018, photo: categoryPhotos.clothing,
    about: 'Quiet colours and natural fabrics, cut and sewn in small numbers.',
    products: [['Rust wool coat', 3490, 'Lined, two pockets'], ['Leather sneakers', 2290], ['Gold necklace', 1890]],
  },
  'jewel-vault': {
    name: 'Aurelia', category: 'Fine jewellery', since: 1962, photo: categoryPhotos.jewellery,
    about: 'Gold, temple jewellery and bridal sets, made by our own goldsmiths for three generations.',
    groups: [['Necklaces', 48], ['Bridal sets', 22], ['Earrings', 76]],
    services: [['Made for you', 0, 'Bring your idea, we draw and make it.'], ['Cleaning and repair', 500]],
  },
  'mirror-salon': {
    name: 'Velvet Room', category: 'Hair & make-up', since: 2017, photo: categoryPhotos.beauty, opens: '10:00', closes: '20:00',
    about: 'Hair, make-up and bridal styling in a calm room with good light.',
    services: [['Cut and blow-dry', 900, 'Wash, cut and styling', 60], ['Hair colour', 2400, 'With a free first talk', 120], ['Bridal make-up', 12000, 'With a trial before the day', 150], ['Head massage', 600, 'Warm oil', 30]],
  },
  'fresh-market': {
    name: 'Pachai Fresh', category: 'Fruit & vegetables', since: 2012, photo: categoryPhotos.grocery, opens: '06:30', closes: '21:30',
    about: 'Fruit and vegetables from farms around the city, on our shelves the same morning.',
    products: [['Tomatoes', 32, '1 kg'], ['Mangoes', 98, '1 kg'], ['Spinach', 20, 'One bunch'], ['Bananas', 45, 'One dozen'], ['Carrots', 48, '1 kg'], ['Coconut', 35, 'One piece']],
    offer: ['Mango week', 15],
  },
  'care-clinic': {
    name: 'Asha Family Clinic', category: 'Family doctors', since: 2008, opens: '09:00', closes: '18:30',
    about: 'Good care, close to home, for children, parents and grandparents.',
    services: [['Children', 500, 'Check-ups and vaccines', 20], ['Dental', 800, 'Cleaning, fillings and braces', 30], ['General health', 400, 'Fever, pain and tests', 15], ['Lab tests', 300, 'Most results the same day']],
  },
  'power-gym': {
    name: 'Iron House', category: 'Gym', since: 2015, opens: '05:00', closes: '23:00',
    about: 'Strength, boxing and yoga under one roof, with trainers who know your name.',
    services: [['Monthly pass', 1499, 'All machines, all day'], ['Strength', 300, 'Small group', 60], ['Boxing', 350, 'For beginners too', 45], ['Yoga flow', 250, 'Mats are here', 60]],
    offer: ['First week free', 100],
  },
  'dream-home': {
    name: 'Nest & Key', category: 'Homes & interiors', since: 2011,
    about: 'We help you to find a home, sell one, or make the one you have beautiful.',
    products: [['Garden villa', 8600000, '3 bedrooms, 2 bathrooms'], ['Lake flat', 5400000, '2 bedrooms, balcony'], ['Town house', 7200000, '3 bedrooms, roof terrace']],
    services: [['Interior design', 25000, 'Plan and 3D pictures'], ['Home valuation', 0, 'In two days']],
  },
  'silver-cloche': {
    name: 'The Silver Room', category: 'Fine dining', since: 2013, photo: categoryPhotos.restaurants, opens: '12:00', closes: '23:00',
    about: 'A small dining room with a changing menu, cooked slowly and served one course at a time.',
    products: [['Tamarind glazed prawns', 780], ['Slow cooked lamb, black garlic', 1240], ['Saffron rice pudding', 420]],
  },
  'in-bloom': {
    name: 'Petal & Stem', category: 'Flower studio', since: 2016, photo: samplePhotos.flowerShop, opens: '08:00', closes: '20:00',
    about: 'Fresh bouquets, potted plants and wedding flowers, tied by hand in our studio.',
    products: [['Rose bouquet', 899], ['Orchid pot', 1250], ['Sunflowers', 650]],
  },
  'slow-brew': {
    name: 'Slow Morning', category: 'Coffee and small plates', since: 2019, opens: '07:30', closes: '22:00',
    about: 'Beans from Chikmagalur, roasted every week, with small plates until late.',
    products: [['Flat white', 180], ['Filter kaapi', 90], ['Pour over', 240], ['Iced coconut latte', 220]],
  },
  'grand-hotel': {
    name: 'The Marigold', category: 'Heritage hotel', since: 1987, photo: samplePhotos.table, opens: '00:00', closes: '23:59',
    about: 'Twenty rooms around a quiet garden, five minutes from the sea.',
    services: [['Garden room', 4200, 'Breakfast included'], ['Sea view', 6800, 'With a balcony'], ['Royal suite', 12500, 'Two rooms and a terrace']],
  },
  'brass-plate': {
    name: 'Rao & Menon Advocates', category: 'Law office', since: 1998, opens: '10:00', closes: '18:30',
    about: 'Clear advice in property, family and company matters, for people and for businesses.',
    services: [['Property', 0, 'Sale, purchase and papers'], ['Company law', 0, 'From the first form on'], ['Family law', 0, 'With care and discretion'], ['Contracts', 0, 'Written and checked']],
  },
  'open-road': {
    name: 'Velocity Motors', category: 'New and used cars', since: 2009, opens: '09:30', closes: '20:00',
    about: 'Checked cars with clear papers. Drive one before you decide.',
    products: [['City hatchback', 680000, 'Petrol, manual'], ['Family SUV', 1420000, 'Diesel, automatic'], ['Electric sedan', 1890000, '480 km range']],
  },
  'the-unboxing': {
    name: 'volt', category: 'Phones and gadgets', since: 2015, opens: '10:00', closes: '21:30',
    about: 'Phones, headphones and watches, with help to set them up and repairs while you wait.',
    products: [['Headphones', 4990], ['Phone', 18990], ['Smart watch', 7490]],
    services: [['Screen repair', 1499, 'While you wait', 60], ['New battery', 899, 'Same day', 45], ['Phone set-up', 0, 'With every new phone', 30]],
  },
  'golden-invitation': {
    name: 'Shubh Events', category: 'Weddings and celebrations', since: 2010, photo: samplePhotos.table,
    about: 'Halls, flowers, lights and music for the days your family will talk about for years.',
    services: [['Mehendi and haldi', 85000, 'Decoration and seating'], ['Wedding day décor', 240000, 'Stage, entrance and tables'], ['Complete planning', 475000, 'From the first list to the last guest'], ['Reception stage', 120000, 'Flowers and light']],
  },
  chalkboard: {
    name: 'Bright Minds', category: 'Tuition for class 6 to 12', since: 2012, opens: '08:00', closes: '20:30',
    about: 'Small groups, patient teachers and a test every second week, so that nobody falls behind.',
    services: [['Maths', 2500, 'Class 9 to 12'], ['Science', 2500, 'Physics and chemistry'], ['English', 1800, 'Speaking and writing'], ['Coding', 2200, 'Python for beginners']],
  },
  'still-water': {
    name: 'still water', category: 'Spa and yoga', since: 2018, opens: '06:00', closes: '20:30',
    about: 'Treatments, warm stones and yoga at sunrise, in a house full of quiet.',
    services: [['Deep rest massage', 2400, 'Whole body', 60], ['Warm stone therapy', 3100, 'Basalt stones and oil', 75], ['Sunrise yoga', 450, 'For beginners too', 45], ['Herbal facial', 1900, 'With fresh herbs', 50]],
  },
}
const shopPictures: Record<string, string[]> = {
  lookbook: [categoryPhotos.clothing, categoryPhotos.footwear, categoryPhotos.jewellery],
  'in-bloom': [samplePhotos.rose, samplePhotos.orchid, samplePhotos.sunflower],
}

function sampleShop(key: string, shop: Shop): PublicBusiness {
  // Addresses of our own pictures, written out in full as the ones from the server are.
  const full = (url: string) => new URL(url, window.location.href).href
  const base = sampleBusinessFor('business-signature')
  return {
    ...base,
    name: shop.name,
    categoryName: shop.category,
    description: shop.about,
    coverUrl: shop.photo ? full(shop.photo) : null,
    yearEstablished: shop.since,
    brandColor: '#6B3FA0',
    workingHours: base.workingHours.map((h) => ({ ...h, opens: shop.opens ?? '10:00', closes: shop.closes ?? '21:00', isClosed: key === 'care-clinic' && h.day === 'Sunday' })),
    productCategories: (shop.groups ?? []).map(([name, productCount], i) => ({ id: `c${i}`, name, productCount })),
    featuredProducts: (shop.products ?? []).map(([name, rupees, text], i) => ({
      ...product(`p${i}`, name, text ?? '', rupees, 'c0', key === 'dream-home' ? 'Buy' : shop.category),
      images: shopPictures[key]?.[i] ? [full(shopPictures[key]![i]!)] : [],
    })),
    totalProducts: shop.products?.length ?? 0,
    services: (shop.services ?? []).map(([name, rupees, text, minutes], i) => ({
      id: `s${i}`, name, description: text ?? null, priceInPaise: rupees ? rupees * 100 : null, priceNote: rupees ? null : 'Free', currency: 'INR',
      durationMinutes: minutes ?? null, imageUrl: null, isFeatured: true,
    })),
    offers: shop.offer
      ? [{ id: 'o1', title: shop.offer[0], description: null, discountPercent: shop.offer[1] < 100 ? shop.offer[1] : null, discountAmountInPaise: null, bannerUrl: null, endDate: null, isFeatured: true }]
      : [],
    templateKey: key,
  }
}

/** Demo storefront for business template previews. */
export function sampleBusinessFor(key: string): PublicBusiness {
  if (shops[key]) return sampleShop(key, shops[key])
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
