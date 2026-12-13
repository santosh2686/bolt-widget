import type { Jurisdiction } from '../types';

// Visual themes, picked with data-bolt-theme on the host page. Figma is the default; see styles/base.scss for the tokens.
export const themes = { figma: 'Figma', custom: 'My version' } as const;
export type Theme = keyof typeof themes;
export const isTheme = (t: string | undefined): t is Theme => !!t && t in themes;

// Light or dark, picked with data-bolt-mode on the host page. Without it the widget follows the device setting.
export type Mode = 'light' | 'dark';
export const isMode = (m: string | undefined): m is Mode => m === 'light' || m === 'dark';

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
      { icon: 'shop', label: 'I want to open a business' },
      { icon: 'map', label: 'Check zoning for a property' },
      { icon: 'file', label: 'Apply for a building permit' },
      { icon: 'receipt', label: 'Get a business tax receipt' },
    ],
    defaultContact: { dept: 'City Hall – Customer Service', phone: '407-555-0100', hours: 'Mon–Fri, 8 am – 5 pm' },
    position: 'right',
    offset: { x: 24, y: 24 },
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
