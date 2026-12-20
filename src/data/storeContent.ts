export interface CustomerReview {
  id: string;
  name: string;
  location: string;
  rating: number;
  date: string;
  headline: string;
  body: string;
  productName: string;
}

export interface StyleTip {
  id: string;
  number: string;
  title: string;
  tagline: string;
  tip: string;
  pairing: string;
  productId: string;
  image: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
  category: 'Metals & Quality' | 'Sizing & Fit' | 'Orders & Shipping' | 'Care';
}

export interface RingSizeRow {
  usSize: string;
  ukSize: string;
  euSize: string;
  diameterMm: string;
}

export const CUSTOMER_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-01',
    name: 'Aarav Mehta',
    location: 'Mumbai',
    rating: 5,
    date: 'December 2026',
    headline: 'Heavy solid silver with great weight',
    body: 'The carabiner chain has real heft and feels very sturdy. The screw-lock clasp is easy to open but stays completely secure all day.',
    productName: 'Carabiner Chain Necklace',
  },
  {
    id: 'rev-02',
    name: 'Elena Rostova',
    location: 'Antwerp',
    rating: 5,
    date: 'November 2026',
    headline: 'The crystal catches the light beautifully',
    body: 'The cut of the crystal cube is crisp and minimal. It looks stunning in person and pairs well with both knitwear and collared shirts.',
    productName: 'Crystal Cube Pendant',
  },
  {
    id: 'rev-03',
    name: 'Kabir Sharma',
    location: 'Bengaluru',
    rating: 5,
    date: 'November 2026',
    headline: 'Custom engraving came out sharp',
    body: 'Had our wedding anniversary date engraved on the signet band. The live 3D preview showed exactly how it looked on arrival.',
    productName: 'Orbit Crystal Ring',
  },
  {
    id: 'rev-04',
    name: 'Sophie Laurent',
    location: 'Paris',
    rating: 5,
    date: 'October 2026',
    headline: 'Clean daily earrings with secure backs',
    body: 'I wear these studs every day to the studio. The four prongs hold the stones firm and the backs never slide off accidentally.',
    productName: 'Square Cut Stud Earrings',
  },
];

export const STYLE_TIPS: StyleTip[] = [
  {
    id: 'style-01',
    number: '01',
    title: 'Layering Chain Lengths',
    tagline: 'Combine 45cm and 50cm chains',
    tip: 'Wear a shorter carabiner chain close to the collarbone and let a crystal pendant hang 5cm below for a balanced two-tier drop.',
    pairing: 'Carabiner Chain Necklace + Crystal Cube Pendant',
    productId: 'orv-carabiner-chain',
    image: '/src/assets/images/orvel_carabiner_chain_1797537104826.jpg',
  },
  {
    id: 'style-02',
    number: '02',
    title: 'Balancing Hands',
    tagline: 'Bold signet on index, clean cuff on wrist',
    tip: 'Pair a bold geometric ring with a brushed metal cuff on the opposite wrist to create clean visual symmetry without overcrowding.',
    pairing: 'Orbit Crystal Ring + Brushed Metal Cuff',
    productId: 'orv-orbit-ring',
    image: '/src/assets/images/real_orbit_ring_1797520014294.jpg',
  },
  {
    id: 'style-03',
    number: '03',
    title: 'Everyday Minimalist Workwear',
    tagline: 'Single crystal stud accents',
    tip: 'Keep daily office looks subtle with matched square cut studs that catch ambient room light without loud ornament.',
    pairing: 'Square Cut Stud Earrings',
    productId: 'orv-facet-studs',
    image: '/src/assets/images/product_facet_studs_1797501818582.jpg',
  },
];

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-01',
    category: 'Metals & Quality',
    question: 'Are your jewelry pieces solid metal or plated?',
    answer:
      'Every piece is cast in 100% solid precious metal—solid 925 sterling silver, solid 18k white gold, or solid 950 platinum. We never use thin electroplating or hollow stampings that fade or peel over time.',
  },
  {
    id: 'faq-02',
    category: 'Metals & Quality',
    question: 'What hallmarks are stamped on each piece?',
    answer:
      'Each finished piece is stamped with its official precious metal hallmark (e.g., 925 for silver, 750 for 18k gold, 950 for platinum) along with our ORVEL studio maker mark.',
  },
  {
    id: 'faq-03',
    category: 'Sizing & Fit',
    question: 'How do I choose the right ring size?',
    answer:
      'You can check our Ring Sizing Chart on the Contact page, or measure the inside diameter of a ring that fits you comfortably in millimeters. If you are between sizes, we recommend ordering one half-size up.',
  },
  {
    id: 'faq-04',
    category: 'Sizing & Fit',
    question: 'How does live 3D custom engraving work?',
    answer:
      'You can enter up to 12 letters, numbers, or dates in the 3D studio. Our live preview renders your text directly onto the metal in real time. Our jeweler then laser-engraves that exact text onto your clasp before shipping.',
  },
  {
    id: 'faq-05',
    category: 'Orders & Shipping',
    question: 'How long does shipping take and is my order insured?',
    answer:
      'Every order ships with full transit insurance via express courier. Orders usually leave our studio within 2 business days and arrive in 3 to 5 business days with signature required.',
  },
  {
    id: 'faq-06',
    category: 'Care',
    question: 'How do I clean and maintain my silver or gold piece?',
    answer:
      'Every order comes with a soft polishing cloth. You can clean your pieces using warm water, a drop of mild dish soap, and a soft cloth. When not wearing, store in the velvet case provided.',
  },
];

export const RING_SIZES_CHART: RingSizeRow[] = [
  { usSize: 'US 5', ukSize: 'J 1/2', euSize: '49', diameterMm: '15.7 mm' },
  { usSize: 'US 6', ukSize: 'L 1/2', euSize: '51.5', diameterMm: '16.5 mm' },
  { usSize: 'US 7', ukSize: 'N 1/2', euSize: '54', diameterMm: '17.3 mm' },
  { usSize: 'US 8', ukSize: 'P 1/2', euSize: '56.5', diameterMm: '18.1 mm' },
  { usSize: 'US 9', ukSize: 'R 1/2', euSize: '59', diameterMm: '19.0 mm' },
  { usSize: 'US 10', ukSize: 'T 1/2', euSize: '61.5', diameterMm: '19.8 mm' },
  { usSize: 'US 11', ukSize: 'V 1/2', euSize: '64', diameterMm: '20.6 mm' },
];
