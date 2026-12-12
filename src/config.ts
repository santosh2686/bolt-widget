import type { Jurisdiction } from './types';

// Per-jurisdiction settings. Everything else (layout, components, motion) is fixed.
export const jurisdictions: Record<string, Jurisdiction> = {
  sanford: {
    id: 'sanford',
    name: 'City of Sanford',
    subtitle: 'City of Sanford assistant',
    shortName: 'Sanford',
    website: 'https://www.sanfordfl.gov',
    placeholder: 'Ask about a Sanford permit or process…',
    nudge: 'How can I help you?',
    disclaimer: 'Bolt can make mistakes. Confirm details with the city department.',
    starters: [
      { icon: 'briefcase', label: 'I want to open a business' },
      { icon: 'home', label: 'Do I need a permit for a fence?' },
      { icon: 'flame', label: 'Schedule a fire inspection' },
      { icon: 'map', label: 'What is my property zoned?' },
    ],
    defaultContact: { dept: 'City Hall – Customer Service', phone: '407-555-0100', hours: 'Mon–Fri, 8 am – 5 pm' },
    position: 'right',
    offset: { x: 24, y: 88 }, // lifted above Sanford's red "Search All" bar
  },
  mapleridge: {
    id: 'mapleridge',
    name: 'Town of Maple Ridge',
    subtitle: 'Town of Maple Ridge assistant',
    shortName: 'Maple Ridge',
    website: 'https://example.org/mapleridge',
    placeholder: 'Ask about a Maple Ridge permit or service…',
    nudge: 'Questions about town services?',
    disclaimer: 'Answers come from the town website. Check with the town office before you apply.',
    starters: [
      { icon: 'receipt', label: 'I want to open a business' },
      { icon: 'home', label: 'Do I need a permit for a fence?' },
      { icon: 'map', label: 'What is my property zoned?' },
      { icon: 'flame', label: 'Schedule a fire inspection' },
    ],
    defaultContact: { dept: 'Town Clerk', phone: '555-0142', email: 'clerk@mapleridge.example', hours: 'Mon–Thu, 9 am – 4 pm' },
    position: 'right',
    offset: { x: 24, y: 24 },
    accent: '#0F6B5C', // demo of the optional accent colour
  },
};
