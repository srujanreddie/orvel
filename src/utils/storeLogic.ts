import type {
  CartItem,
  CurrencyCode,
  GeometryPreset,
  MetalVariant,
  Product,
} from '../types/store';

const VALID_GEOMETRY_PRESETS: ReadonlySet<GeometryPreset> = new Set([
  'carabiner-chain',
  'crystal-cube',
  'orbit-ring',
  'facet-stud',
  'brushed-cuff',
  'chain-ring-set',
  'watch-dress',
  'watch-chrono',
  'watch-tank',
  'watch-skeleton',
  'gold-herringbone',
  'gold-huggies',
  'gold-signet',
  'gold-rope-bracelet',
  'gold-medallion',
  'gold-croissant-ring',
]);

export function calculateUnitPrice(
  basePrice: number,
  metalVariant?: MetalVariant,
): number {
  const safeBase = Number.isFinite(basePrice) && basePrice >= 0 ? basePrice : 0;
  const delta =
    metalVariant && Number.isFinite(metalVariant.priceDelta)
      ? metalVariant.priceDelta
      : 0;
  return Math.max(0, Math.round(safeBase + delta));
}

export function formatMoney(
  amountInInr: number,
  currency: CurrencyCode,
  inrPerUsd: number,
): string {
  const safeInr = Number.isFinite(amountInInr) ? Math.max(0, amountInInr) : 0;
  if (currency === 'USD') {
    const rate = inrPerUsd > 0 ? inrPerUsd : 84;
    const usd = safeInr / rate;
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: usd >= 100 ? 0 : 2,
    }).format(usd);
  }
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(safeInr);
}

export function calculateCartSummary(
  items: CartItem[],
  giftBoxEnabled: boolean,
  giftBoxFeeInr: number,
): {
  itemCount: number;
  subtotalInr: number;
  giftBoxInr: number;
  totalInr: number;
} {
  let itemCount = 0;
  let subtotalInr = 0;

  for (const item of items) {
    const qty = Math.max(1, Math.floor(item.quantity));
    const variant =
      item.product.metalVariants.find((v) => v.id === item.metalVariantId) ??
      item.product.metalVariants[0];
    const unit = calculateUnitPrice(item.product.basePrice, variant);
    itemCount += qty;
    subtotalInr += unit * qty;
  }

  const giftBoxInr =
    items.length > 0 && giftBoxEnabled ? Math.max(0, giftBoxFeeInr) : 0;

  return {
    itemCount,
    subtotalInr,
    giftBoxInr,
    totalInr: subtotalInr + giftBoxInr,
  };
}

export function deriveCategories(products: Product[]): string[] {
  const seen = new Set<string>();
  for (const p of products) {
    const cat = p.category.trim();
    if (cat) seen.add(cat);
  }
  return ['All', ...Array.from(seen)];
}

export function filterProducts(
  products: Product[],
  activeCategory: string,
  searchQuery: string,
): Product[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();
  return products.filter((product) => {
    const matchesCategory =
      activeCategory === 'All' || product.category === activeCategory;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    const haystack = [
      product.name,
      product.sku,
      product.category,
      product.hallmark,
      product.shortSpec,
      product.description,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function validateCatalogPayload(
  raw: unknown,
): { ok: true; products: Product[] } | { ok: false; error: string } {
  if (!Array.isArray(raw)) {
    return { ok: false, error: 'Catalog JSON must be an array of Product objects.' };
  }

  const validated: Product[] = [];

  for (let i = 0; i < raw.length; i++) {
    const item = raw[i];
    if (!item || typeof item !== 'object') {
      return { ok: false, error: `Item at index ${i} must be an object.` };
    }
    const rec = item as Record<string, unknown>;

    const requiredStrings: (keyof Product)[] = [
      'id',
      'sku',
      'name',
      'category',
      'hallmark',
      'shortSpec',
      'description',
    ];
    for (const key of requiredStrings) {
      if (typeof rec[key] !== 'string' || rec[key].trim().length === 0) {
        return {
          ok: false,
          error: `Item #${i + 1}: "${key}" must be a non-empty string.`,
        };
      }
    }

    if (typeof rec.basePrice !== 'number' || !Number.isFinite(rec.basePrice) || rec.basePrice < 0) {
      return {
        ok: false,
        error: `Item #${i + 1}: "basePrice" must be a non-negative number.`,
      };
    }

    if (
      typeof rec.geometryPreset !== 'string' ||
      !VALID_GEOMETRY_PRESETS.has(rec.geometryPreset as GeometryPreset)
    ) {
      return {
        ok: false,
        error: `Item #${i + 1}: "geometryPreset" is not a recognized studio 3D preset.`,
      };
    }

    if (!Array.isArray(rec.sizes) || rec.sizes.length === 0 || rec.sizes.some((s) => typeof s !== 'string' || !s.trim())) {
      return {
        ok: false,
        error: `Item #${i + 1}: "sizes" must be a non-empty array of strings.`,
      };
    }

    if (!Array.isArray(rec.metalVariants) || rec.metalVariants.length === 0) {
      return {
        ok: false,
        error: `Item #${i + 1}: "metalVariants" must include at least one variant.`,
      };
    }

    const metalVariants: MetalVariant[] = [];
    for (let vIdx = 0; vIdx < rec.metalVariants.length; vIdx++) {
      const mv = rec.metalVariants[vIdx];
      if (!mv || typeof mv !== 'object') {
        return {
          ok: false,
          error: `Item #${i + 1}, variant #${vIdx + 1}: must be an object.`,
        };
      }
      const mRec = mv as Record<string, unknown>;
      if (
        typeof mRec.id !== 'string' ||
        !mRec.id.trim() ||
        typeof mRec.label !== 'string' ||
        !mRec.label.trim() ||
        typeof mRec.swatchHex !== 'string' ||
        typeof mRec.metalness !== 'number' ||
        typeof mRec.roughness !== 'number' ||
        typeof mRec.priceDelta !== 'number'
      ) {
        return {
          ok: false,
          error: `Item #${i + 1}, variant #${vIdx + 1}: missing required metal variant fields.`,
        };
      }
      metalVariants.push({
        id: mRec.id.trim(),
        label: mRec.label.trim(),
        swatchHex: mRec.swatchHex.trim(),
        metalness: Math.min(1, Math.max(0, mRec.metalness)),
        roughness: Math.min(1, Math.max(0, mRec.roughness)),
        priceDelta: mRec.priceDelta,
      });
    }

    const images = Array.isArray(rec.images)
      ? rec.images.filter((img): img is string => typeof img === 'string' && img.trim().length > 0)
      : [];

    validated.push({
      id: (rec.id as string).trim(),
      sku: (rec.sku as string).trim(),
      name: (rec.name as string).trim(),
      category: (rec.category as string).trim(),
      basePrice: rec.basePrice,
      hallmark: (rec.hallmark as string).trim(),
      weightGrams:
        typeof rec.weightGrams === 'number' && Number.isFinite(rec.weightGrams)
          ? rec.weightGrams
          : undefined,
      shortSpec: (rec.shortSpec as string).trim(),
      description: (rec.description as string).trim(),
      sizes: (rec.sizes as string[]).map((s) => s.trim()),
      metalVariants,
      engravable: Boolean(rec.engravable),
      geometryPreset: rec.geometryPreset as GeometryPreset,
      images,
    });
  }

  return { ok: true, products: validated };
}

export function computeScrollChapterState(scrollProgress: number): {
  chapterIndex: 0 | 1 | 2;
  clampedProgress: number;
  basaltFocus: number;
  claspFocus: number;
  crystalExplode: number;
} {
  const p = Math.min(1, Math.max(0, Number.isFinite(scrollProgress) ? scrollProgress : 0));
  const chapterIndex: 0 | 1 | 2 = p < 0.33 ? 0 : p < 0.66 ? 1 : 2;
  const basaltFocus = Math.max(0, 1 - Math.abs(p - 0.16) * 3.2);
  const claspFocus = Math.max(0, 1 - Math.abs(p - 0.5) * 3.2);
  const crystalExplode =
    p >= 1 ? 1 : p > 0.66 ? Math.min(1, (p - 0.66) / 0.34) : 0;

  return {
    chapterIndex,
    clampedProgress: p,
    basaltFocus,
    claspFocus,
    crystalExplode,
  };
}

export function generateReceiptId(date: Date = new Date()): string {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  const hh = String(date.getHours()).padStart(2, '0');
  const min = String(date.getMinutes()).padStart(2, '0');
  const sec = String(date.getSeconds()).padStart(2, '0');
  return `ORV-${yyyy}${mm}${dd}-${hh}${min}${sec}`;
}
