import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  calculateUnitPrice,
  computeScrollChapterState,
  deriveCategories,
  filterProducts,
  formatMoney,
  generateReceiptId,
  validateCatalogPayload,
} from './storeLogic';
import type { Product } from '../types/store';

const SAMPLE_VALID_PRODUCT: Product = {
  id: 'orv-001',
  sku: 'ORV-CLSP-01',
  name: 'Basalt Carabiner Link',
  category: 'Chains',
  basePrice: 48000,
  hallmark: '925 Sterling Silver',
  weightGrams: 34,
  shortSpec: 'Machined oval lock · 45cm box link',
  description: 'Architectural sterling silver carabiner engineered with chamfered lock tolerances.',
  sizes: ['42cm', '45cm', '50cm'],
  metalVariants: [
    {
      id: 'silver-925',
      label: '925 Sterling Silver',
      swatchHex: '#D7D5E2',
      metalness: 0.98,
      roughness: 0.14,
      priceDelta: 0,
    },
    {
      id: 'platinum-950',
      label: '950 Platinum',
      swatchHex: '#C8C5D4',
      metalness: 1,
      roughness: 0.06,
      priceDelta: 42000,
    },
  ],
  engravable: true,
  geometryPreset: 'carabiner-chain',
  images: [],
};

test('calculateUnitPrice adds metal delta safely', () => {
  assert.equal(calculateUnitPrice(48000, SAMPLE_VALID_PRODUCT.metalVariants[0]), 48000);
  assert.equal(calculateUnitPrice(48000, SAMPLE_VALID_PRODUCT.metalVariants[1]), 90000);
});

test('formatMoney formats INR and USD deterministically', () => {
  const inr = formatMoney(84000, 'INR', 84);
  assert.match(inr, /84,000/);
  const usd = formatMoney(84000, 'USD', 84);
  assert.equal(usd, '$1,000');
});

test('calculateCartSummary computes subtotal, gift box, and total', () => {
  const summaryWithGift = calculateCartSummary(
    [
      {
        cartKey: 'orv-001::platinum-950::45cm::ORV',
        product: SAMPLE_VALID_PRODUCT,
        metalVariantId: 'platinum-950',
        size: '45cm',
        engravingText: 'ORV',
        quantity: 2,
      },
    ],
    true,
    1800,
  );
  assert.equal(summaryWithGift.itemCount, 2);
  assert.equal(summaryWithGift.subtotalInr, 180000);
  assert.equal(summaryWithGift.giftBoxInr, 1800);
  assert.equal(summaryWithGift.totalInr, 181800);

  const emptySummary = calculateCartSummary([], true, 1800);
  assert.equal(emptySummary.totalInr, 0);
  assert.equal(emptySummary.giftBoxInr, 0);
});

test('validateCatalogPayload accepts valid array and rejects malformed entries', () => {
  const valid = validateCatalogPayload([SAMPLE_VALID_PRODUCT]);
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.products.length, 1);
    assert.equal(valid.products[0].sku, 'ORV-CLSP-01');
  }

  const notArray = validateCatalogPayload({ bad: true });
  assert.equal(notArray.ok, false);

  const withNewPresets = validateCatalogPayload([
    { ...SAMPLE_VALID_PRODUCT, id: 'orv-cuff', geometryPreset: 'brushed-cuff' },
    { ...SAMPLE_VALID_PRODUCT, id: 'orv-duo', geometryPreset: 'chain-ring-set' },
    { ...SAMPLE_VALID_PRODUCT, id: 'orv-watch-1', category: 'Watches', geometryPreset: 'watch-dress' },
    { ...SAMPLE_VALID_PRODUCT, id: 'orv-watch-2', category: 'Watches', geometryPreset: 'watch-chrono' },
    { ...SAMPLE_VALID_PRODUCT, id: 'orv-gold-1', geometryPreset: 'gold-herringbone' },
    { ...SAMPLE_VALID_PRODUCT, id: 'orv-gold-2', geometryPreset: 'gold-croissant-ring' },
  ]);
  assert.equal(withNewPresets.ok, true);

  const badPreset = validateCatalogPayload([
    { ...SAMPLE_VALID_PRODUCT, geometryPreset: 'invalid-shape' },
  ]);
  assert.equal(badPreset.ok, false);
});

test('deriveCategories and filterProducts filter accurately', () => {
  const second: Product = {
    ...SAMPLE_VALID_PRODUCT,
    id: 'orv-002',
    sku: 'ORV-RNG-02',
    name: 'Refraction Orbit Ring',
    category: 'Rings',
    geometryPreset: 'orbit-ring',
  };
  const list = [SAMPLE_VALID_PRODUCT, second];
  assert.deepEqual(deriveCategories(list), ['All', 'Chains', 'Rings']);
  assert.equal(filterProducts(list, 'Rings', '').length, 1);
  assert.equal(filterProducts(list, 'All', 'orbit').length, 1);
  assert.equal(filterProducts(list, 'Chains', 'orbit').length, 0);
});

test('computeScrollChapterState transitions chapters and crystal explosion cleanly', () => {
  assert.equal(computeScrollChapterState(0.1).chapterIndex, 0);
  assert.equal(computeScrollChapterState(0.5).chapterIndex, 1);
  const ch3 = computeScrollChapterState(1);
  assert.equal(ch3.chapterIndex, 2);
  assert.equal(ch3.crystalExplode, 1);
});

import { parseHash, buildHash } from './navigation';

test('generateReceiptId produces timestamped ORV reference', () => {
  const id = generateReceiptId(new Date(2026, 11, 17, 9, 5, 3));
  assert.equal(id, 'ORV-20261217-090503');
});

test('parseHash and buildHash handle multi-page navigation routes', () => {
  assert.deepEqual(parseHash(''), { page: 'home' });
  assert.deepEqual(parseHash('#'), { page: 'home' });
  assert.deepEqual(parseHash('#home'), { page: 'home' });
  assert.deepEqual(parseHash('#shop'), { page: 'shop', category: undefined });
  assert.deepEqual(parseHash('#shop?category=Rings'), { page: 'shop', category: 'Rings' });
  assert.deepEqual(parseHash('#product/orv-orbit-ring'), {
    page: 'product',
    productId: 'orv-orbit-ring',
  });
  assert.deepEqual(parseHash('#about'), { page: 'about' });
  assert.deepEqual(parseHash('#contact'), { page: 'contact' });

  assert.equal(buildHash({ page: 'home' }), '#home');
  assert.equal(buildHash({ page: 'shop' }), '#shop');
  assert.equal(buildHash({ page: 'shop', category: 'Necklaces' }), '#shop?category=Necklaces');
  assert.equal(
    buildHash({ page: 'product', productId: 'orv-crystal-pendant' }),
    '#product/orv-crystal-pendant',
  );
  assert.equal(buildHash({ page: 'about' }), '#about');
  assert.equal(buildHash({ page: 'contact' }), '#contact');
});
