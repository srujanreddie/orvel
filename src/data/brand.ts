import type { BrandConfig } from '../types/store';

export const ORVEL_BRAND: BrandConfig = {
  name: 'ORVEL',
  eyebrowBadge: 'Fine Jewelry',
  heroHeadlineUpright: 'Modern',
  heroHeadlineItalic: 'Silver & Crystal',
  heroSubline:
    'Everyday fine jewelry made in solid 925 sterling silver, 18k white gold, and 950 platinum.',
  defaultCurrency: 'INR',
  defaultHeroLighting: 'obsidian',
  inrPerUsd: 84,
  giftBoxFeeInr: 1800,
  contactEmail: 'hello@orvel.studio',
  atelierCity: 'Mumbai · Antwerp',
  navLinks: [
    { label: 'Shop', href: '#collection' },
    { label: 'How It’s Made', href: '#craft' },
  ],
  craftChapters: [
    {
      index: '01',
      title: 'Solid Metals',
      subtitle: 'Real Silver, Gold & Platinum',
      materialNote: '925 Sterling Silver · 18k White Gold · 950 Platinum',
      detail:
        'Every chain, ring, and cuff is made from solid precious metal with smooth satin and shiny edges.',
    },
    {
      index: '02',
      title: 'Strong Clasps',
      subtitle: 'Built to Stay Shut',
      materialNote: 'Screw-Lock Clasps',
      detail:
        'Our screw-lock clasps and stone settings are made to feel solid and stay secure for daily wear.',
    },
    {
      index: '03',
      title: 'Safe Packaging',
      subtitle: 'Insured Shipping',
      materialNote: 'Free Velvet Case & Care Card',
      detail:
        'Every order ships with insurance, a care card, a cleaning cloth, and an optional gift box.',
    },
  ],
};
