// MOCK CONTENT for the demo. Paths, phone numbers (555) and excerpts are invented.
import type { Answer, Jurisdiction, Source } from '../types';

const today = new Date().toISOString().slice(0, 10);

function src(j: Jurisdiction, n: number, title: string, path: string, type: 'PDF' | 'Web', excerpt: string): Source {
  return { n, title, url: j.website, path, type, retrieved: today, excerpt };
}

export const businessTypes = [
  'Retail shop',
  'Restaurant or food',
  'Home-based business',
  'Office or professional',
  'Contractor',
  'Salon or personal care',
  'Not sure yet',
];

export function businessAnswer(j: Jurisdiction, type: string): Answer {
  const city = j.shortName;
  const t = type === 'Not sure yet' ? 'business' : type.toLowerCase();
  return {
    summary: `To open a ${t} in ${city}, confirm the zoning, register the business, get a Business Tax Receipt, pass a fire inspection and finish any building work before you open.`,
    intro: `Most first-time owners finish these steps in 3–6 weeks. Start with zoning, because it decides what the rest of the process looks like.[^1]`,
    steps: [
      {
        title: 'Check the zoning for your location',
        text: `Look up the parcel on the [zoning map](${j.website}) and check that a ${t} is a permitted use.[^2]`,
        bullets: [
          'Retail is usually allowed in **GC-2** (General Commercial) and **CBD** (Central Business District).[^3]',
          'In **MI-2** (Medium Industrial) retail needs a conditional use approval.',
          'Ask Planning for a zoning verification letter if you are unsure.[^4]',
        ],
      },
      {
        title: 'Register with the State of Florida',
        text: 'Register your business name or entity with the state before applying with the city.[^5]',
        bullets: ['Sole proprietors using a trade name file a fictitious name.', 'LLCs and corporations file articles of organisation.'],
      },
      {
        title: 'Apply for a Business Tax Receipt (BTR)',
        text: `Every business operating in ${city} needs a BTR, renewed each year by 30 September.[^6]`,
        bullets: [
          'Bring proof of state registration and your zoning approval.',
          'Fees depend on business type and square footage.[^7]',
          'Home-based businesses use a shorter form.[^8]',
        ],
      },
      {
        title: 'Book a fire inspection',
        text: 'Fire Prevention inspects the premises before the BTR is issued.[^9]',
        bullets: ['Have extinguishers, exit signs and clear exits in place.', 'Call {tel:407-555-0130} to schedule.'],
      },
      {
        title: 'Get permits for any building work',
        text: 'Signs, renovations, new walls or electrical changes each need a building permit.[^10]',
        bullets: ['Apply online through the permit portal.[^11]', 'Sign permits are separate from building permits.[^12]'],
      },
    ],
    links: [
      { label: 'Business Tax Receipts', url: j.website },
      { label: 'Zoning map', url: j.website },
      { label: 'Permit portal', url: j.website },
    ],
    contact: { dept: 'Planning & Development Services', phone: '407-555-0120', email: 'planning@example.gov', hours: 'Mon–Fri, 8 am – 5 pm' },
    sources: [
      src(j, 1, 'Starting a business in ' + city, 'Business › Start a business', 'Web', 'A step-by-step overview for new business owners.'),
      src(j, 2, 'Zoning map and districts', 'Planning › Zoning', 'Web', 'Use the interactive map to find the zoning district of any parcel.'),
      src(j, 3, 'Land Development Code – Schedule of uses', 'Planning › Land Development Code', 'PDF', 'Retail sales and services are permitted in GC-2 and CBD districts.'),
      src(j, 4, 'Zoning verification letters', 'Planning › Services', 'Web', 'Request a letter confirming the zoning and permitted uses of a property.'),
      src(j, 5, 'State registration requirements', 'Business › Registration', 'Web', 'Businesses must register with the state before applying locally.'),
      src(j, 6, 'Business Tax Receipts', 'Business › Tax receipts', 'Web', 'All businesses operating within city limits must obtain a BTR annually.'),
      src(j, 7, 'BTR fee schedule', 'Business › Tax receipts › Fees', 'PDF', 'Fees are based on classification and square footage of the premises.'),
      src(j, 8, 'Home-based business application', 'Business › Tax receipts › Forms', 'PDF', 'Home occupations must meet the conditions in the Land Development Code.'),
      src(j, 9, 'Fire inspections for new businesses', 'Fire › Fire Prevention', 'Web', 'An inspection is required before a Business Tax Receipt is issued.'),
      src(j, 10, 'When do I need a building permit?', 'Building › Permits', 'Web', 'Permits are required for construction, alteration and electrical work.'),
      src(j, 11, 'Online permit portal guide', 'Building › Permits › Apply online', 'PDF', 'Create an account to apply, pay and track permits online.'),
      src(j, 12, 'Sign permits', 'Building › Permits › Signs', 'Web', 'Permanent signs require a separate sign permit and approved drawings.'),
    ],
    followUps: ['How much does a BTR cost?', 'How long does the fire inspection take?', 'Do I need a sign permit?', "That's all, thanks"],
  };
}

export function fenceAnswer(j: Jurisdiction): Answer {
  return {
    summary: `Yes, ${j.shortName} requires a building permit for a new or replacement fence.`,
    steps: [
      { title: 'Check height limits', text: 'Up to 6 ft in back yards and 4 ft in front yards.[^1]' },
      { title: 'Prepare a site plan', text: 'Show the fence line, height and material on your property survey.[^2]' },
      { title: 'Apply through the permit portal', text: `Pay the fee online; review usually takes 3–5 business days.[^2]` },
    ],
    links: [{ label: 'Fence permits', url: j.website }],
    contact: { dept: 'Building Division', phone: '407-555-0110' },
    sources: [
      src(j, 1, 'Fence and wall regulations', 'Planning › Land Development Code', 'PDF', 'Fences in rear yards shall not exceed six feet in height.'),
      src(j, 2, 'Residential permits', 'Building › Permits', 'Web', 'Fences, sheds and pools need a residential permit.'),
    ],
    followUps: ['What does a fence permit cost?', 'Do I need an HOA approval too?', "That's all, thanks"],
  };
}

export function permitAnswer(j: Jurisdiction): Answer {
  return {
    summary: `Apply for a building permit online through the ${j.shortName} permit portal, with your plans and a contractor or owner-builder form.`,
    steps: [
      { title: 'Check whether you need one', text: 'New construction, remodels, repairs and additions need a permit.[^1]' },
      { title: 'Prepare your documents', text: 'Site plan, construction drawings and the contractor or owner-builder form.[^1]' },
      { title: 'Apply and pay online', text: 'Create a portal account, upload your documents and pay the plan review fee.[^2]' },
    ],
    links: [
      { label: 'Permit portal', url: j.website },
      { label: 'Building Division', url: j.website },
    ],
    contact: { dept: 'Building Division', phone: '407-555-0110' },
    sources: [
      src(j, 1, 'When do I need a building permit?', 'Building › Permits', 'Web', 'Permits are required for construction, alteration and electrical work.'),
      src(j, 2, 'Online permit portal guide', 'Building › Permits › Apply online', 'PDF', 'Create an account to apply, pay and track permits online.'),
    ],
    followUps: ['How long does plan review take?', 'Can I pull a permit as the owner?', "That's all, thanks"],
  };
}

export function fireAnswer(j: Jurisdiction): Answer {
  return {
    summary: 'You can book a fire inspection by phone or email with Fire Prevention, usually within 2–3 business days.',
    steps: [
      { title: 'Have your details ready', text: 'Business name, address and your Business Tax Receipt or permit number.[^1]' },
      { title: 'Contact Fire Prevention', text: 'Call {tel:407-555-0130} or email {mail:fireprevention@example.gov}.' },
    ],
    contact: { dept: 'Fire Prevention Bureau', phone: '407-555-0130', email: 'fireprevention@example.gov', hours: 'Mon–Fri, 8 am – 4:30 pm' },
    sources: [src(j, 1, 'Fire inspections', 'Fire › Fire Prevention', 'Web', 'Inspections are scheduled by appointment.')],
    followUps: ['What do inspectors check?', "That's all, thanks"],
  };
}

export function zoningAnswer(j: Jurisdiction): Answer {
  return {
    summary: `Find your zoning on the ${j.shortName} zoning map by searching your address or parcel number.`,
    paragraphs: [
      `Open the [interactive zoning map](${j.website}), search your address, and click the parcel. The district code appears in the details panel, for example **SR-1** (Single-family residential) or **GC-2** (General Commercial).[^1]`,
    ],
    links: [{ label: 'Zoning map', url: j.website }],
    contact: { dept: 'Planning & Development Services', phone: '407-555-0120' },
    sources: [src(j, 1, 'Zoning map and districts', 'Planning › Zoning', 'Web', 'Use the interactive map to find the zoning district of any parcel.')],
    followUps: ['What can I build in SR-1?', "That's all, thanks"],
  };
}

export function notFoundAnswer(j: Jurisdiction): Answer {
  return {
    summary: `I couldn't find this on the ${j.name} website. The team below can help you directly.`,
    contact: j.defaultContact,
  };
}

export function scopeAnswer(j: Jurisdiction): Answer {
  return {
    summary: `I can only help with ${j.name} services, such as permits, zoning, business tax receipts and inspections.`,
    followUps: j.starters.slice(0, 3).map((s) => s.label),
  };
}
