export type CurrencyCode = 'INR' | 'USD';

export type HeroLightingMode = 'obsidian' | 'pearl';

export type GeometryPreset =
  | 'carabiner-chain'
  | 'crystal-cube'
  | 'orbit-ring'
  | 'facet-stud'
  | 'brushed-cuff'
  | 'chain-ring-set'
  | 'watch-dress'
  | 'watch-chrono'
  | 'watch-tank'
  | 'watch-skeleton'
  | 'gold-herringbone'
  | 'gold-huggies'
  | 'gold-signet'
  | 'gold-rope-bracelet'
  | 'gold-medallion'
  | 'gold-croissant-ring';

export interface CraftChapter {
  index: string;
  title: string;
  subtitle: string;
  materialNote: string;
  detail: string;
}

export interface BrandConfig {
  name: string;
  eyebrowBadge: string;
  heroHeadlineUpright: string;
  heroHeadlineItalic: string;
  heroSubline: string;
  defaultCurrency: CurrencyCode;
  defaultHeroLighting: HeroLightingMode;
  inrPerUsd: number;
  giftBoxFeeInr: number;
  contactEmail: string;
  atelierCity: string;
  navLinks: { label: string; href: string }[];
  craftChapters: CraftChapter[];
}

export interface MetalVariant {
  id: string;
  label: string;
  swatchHex: string;
  metalness: number;
  roughness: number;
  priceDelta: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  basePrice: number;
  hallmark: string;
  weightGrams?: number;
  shortSpec: string;
  description: string;
  sizes: string[];
  metalVariants: MetalVariant[];
  engravable: boolean;
  geometryPreset: GeometryPreset;
  images: string[];
}

export interface CartItem {
  cartKey: string;
  product: Product;
  metalVariantId: string;
  size: string;
  engravingText: string;
  quantity: number;
}

export interface AtelierReceipt {
  referenceId: string;
  issuedAtIso: string;
  recipientName: string;
  recipientEmail: string;
  currency: CurrencyCode;
  items: {
    sku: string;
    name: string;
    metalLabel: string;
    size: string;
    engravingText: string;
    quantity: number;
    lineTotalInr: number;
  }[];
  giftBoxEnabled: boolean;
  giftNote: string;
  subtotalInr: number;
  giftBoxInr: number;
  totalInr: number;
}
