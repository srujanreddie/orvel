import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Box,
  Check,
  ChevronRight,
  Clock,
  HelpCircle,
  Image as ImageIcon,
  ShieldCheck,
  Sparkles,
  Truck,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import { RING_SIZES_CHART } from '../../data/storeContent';
import type { Product } from '../../types/store';
import { calculateUnitPrice } from '../../utils/storeLogic';
import { ProductFallbackArt } from '../common/ProductFallbackArt';
import { StudioTurntable3D } from '../three/StudioTurntable3D';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';

interface ProductDetailPageProps {
  productId?: string;
  onNavigateShop: (category?: string) => void;
  onNavigateProduct: (productId: string) => void;
}

export function ProductDetailPage({
  productId,
  onNavigateShop,
  onNavigateProduct,
}: ProductDetailPageProps) {
  const { products, formatPrice } = useStoreData();
  const { addToCart, setIsOpen: setCartOpen } = useCart();

  // Find product by id or sku
  const currentProduct: Product =
    products.find(
      (p) =>
        p.id.toLowerCase() === (productId || '').toLowerCase() ||
        p.sku.toLowerCase() === (productId || '').toLowerCase(),
    ) ||
    products[0] || {
      id: 'fallback',
      sku: 'ORV-01',
      name: 'Carabiner Chain Necklace',
      category: 'Necklaces',
      basePrice: 18500,
      hallmark: '925 Sterling Silver',
      weightGrams: 38,
      shortSpec: 'Solid metal chain with a screw-lock clasp',
      description: 'A smooth everyday chain necklace with a screw-lock carabiner clasp.',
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
      ],
      engravable: true,
      geometryPreset: 'carabiner-chain',
      images: [],
    };

  const [selectedMetalId, setSelectedMetalId] = useState<string>(
    currentProduct.metalVariants[0]?.id ?? 'silver-925',
  );
  const [selectedSize, setSelectedSize] = useState<string>(
    currentProduct.sizes[0] ?? 'Standard',
  );
  const [selectedImageIndex, setSelectedImageIndex] = useState<number>(0);
  const [engravingText, setEngravingText] = useState<string>('');
  const [mediaMode, setMediaMode] = useState<'3d' | 'photo'>('3d');
  const [buttonState, setButtonState] = useState<'idle' | 'adding' | 'added'>('idle');
  const [sizeChartOpen, setSizeChartOpen] = useState(false);

  // Sync state whenever productId changes
  useEffect(() => {
    setSelectedMetalId(currentProduct.metalVariants[0]?.id ?? 'silver-925');
    setSelectedSize(currentProduct.sizes[0] ?? 'Standard');
    setSelectedImageIndex(0);
    setEngravingText('');
    setMediaMode('3d');
    setButtonState('idle');
  }, [currentProduct.id]);

  const activeMetal =
    currentProduct.metalVariants.find((m) => m.id === selectedMetalId) ??
    currentProduct.metalVariants[0];

  const unitPrice = calculateUnitPrice(currentProduct.basePrice, activeMetal);

  const handleAdd = () => {
    if (buttonState !== 'idle') return;
    setButtonState('adding');
    addToCart({
      product: currentProduct,
      metalVariantId: activeMetal.id,
      size: selectedSize,
      engravingText: currentProduct.engravable ? engravingText : '',
      quantity: 1,
    });
    window.setTimeout(() => {
      setButtonState('added');
      window.setTimeout(() => {
        setCartOpen(true);
        setButtonState('idle');
      }, 350);
    }, 150);
  };

  // Other pieces to explore
  const relatedPieces = products
    .filter((p) => p.id !== currentProduct.id)
    .slice(0, 3);

  return (
    <div className="pt-24 pb-24 px-6 md:px-10 max-w-7xl mx-auto">
      {/* Breadcrumb Navigation */}
      <nav aria-label="Breadcrumbs" className="mb-8 flex items-center gap-2 text-xs text-[#5B566B]">
        <button
          type="button"
          onClick={() => onNavigateShop()}
          className="hover:text-[#14121B] flex items-center gap-1 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Shop</span>
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#5B566B]/50" />
        <button
          type="button"
          onClick={() => onNavigateShop(currentProduct.category)}
          className="hover:text-[#14121B] cursor-pointer"
        >
          {currentProduct.category}
        </button>
        <ChevronRight className="w-3.5 h-3.5 text-[#5B566B]/50" />
        <span className="text-[#14121B] font-medium truncate">{currentProduct.name}</span>
      </nav>

      {/* Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Left Column: Interactive 360° 3D Studio & Photo Switcher */}
        <div className="lg:col-span-7">
          <div className="relative aspect-square sm:aspect-[4/3] lg:aspect-[1/1] w-full rounded-3xl overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#2A243B_0%,#15121D_62%,#0B0910_100%)] border border-[#C7B8EA]/18 shadow-2xl">
            {mediaMode === '3d' || currentProduct.images.length === 0 ? (
              <WebGLErrorBoundary>
                <StudioTurntable3D
                  geometryPreset={currentProduct.geometryPreset}
                  activeMetal={activeMetal}
                  engravingText={currentProduct.engravable ? engravingText : ''}
                />
              </WebGLErrorBoundary>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentProduct.images[selectedImageIndex] || currentProduct.images[0]}
                  initial={{ opacity: 0, scale: 1.03 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className="w-full h-full"
                >
                  <img
                    src={currentProduct.images[selectedImageIndex] || currentProduct.images[0]}
                    alt={currentProduct.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </motion.div>
              </AnimatePresence>
            )}

            {/* Bottom floating control bar */}
            <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-3 pointer-events-none">
              <span className="px-3.5 py-1.5 rounded-full hud-surface-dark text-[10px] tracking-[0.16em] uppercase text-[#D7D5E2] shadow-sm">
                {mediaMode === '3d' ? 'Drag to Turn · Scroll to Zoom' : currentProduct.hallmark}
              </span>

              {currentProduct.images.length > 0 && (
                <div className="inline-flex items-center p-1 rounded-full hud-surface-dark pointer-events-auto shadow-sm">
                  <button
                    type="button"
                    onClick={() => setMediaMode('3d')}
                    className={`relative inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.06em] cursor-pointer transition-colors ${
                      mediaMode === '3d' ? 'text-[#14121B]' : 'text-[#D7D5E2] hover:text-white'
                    }`}
                  >
                    {mediaMode === '3d' && (
                      <motion.span
                        layoutId="activeMediaPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#F8F6FC] z-0"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      <Box className="w-3 h-3" aria-hidden="true" />
                      <span>3D</span>
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaMode('photo')}
                    className={`relative inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.06em] cursor-pointer transition-colors ${
                      mediaMode === 'photo' ? 'text-[#14121B]' : 'text-[#D7D5E2] hover:text-white'
                    }`}
                  >
                    {mediaMode === 'photo' && (
                      <motion.span
                        layoutId="activeMediaPill"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                        className="absolute inset-0 rounded-full bg-[#F8F6FC] z-0"
                      />
                    )}
                    <span className="relative z-10 inline-flex items-center gap-1">
                      <ImageIcon className="w-3 h-3" aria-hidden="true" />
                      <span>Photo</span>
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Interactive photo thumbnail gallery if multiple views exist */}
          {mediaMode === 'photo' && currentProduct.images.length > 1 && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-3.5 flex items-center gap-2.5 overflow-x-auto pb-1"
            >
              {currentProduct.images.map((imgUrl, idx) => {
                const isSelected = idx === selectedImageIndex;
                return (
                  <motion.button
                    key={imgUrl}
                    type="button"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedImageIndex(idx)}
                    className={`relative w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer shrink-0 ${
                      isSelected
                        ? 'border-[#14121B] shadow-md ring-2 ring-[#14121B]/15'
                        : 'border-[#14121B]/15 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img
                      src={imgUrl}
                      alt={`${currentProduct.name} view ${idx + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </motion.button>
                );
              })}
            </motion.div>
          )}
        </div>

        {/* Right Column: Contiguous Purchase Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between gap-8 liquid-glass-surface p-6 md:p-8 rounded-3xl">
          <div>
            <div className="flex items-center justify-between gap-3 text-[11px] tracking-[0.18em] uppercase text-[#5B566B] mb-2">
              <span>
                {currentProduct.category} · {currentProduct.sku}
              </span>
              {currentProduct.weightGrams ? (
                <span className="tabular-nums">{currentProduct.weightGrams}g solid metal</span>
              ) : null}
            </div>

            <h1 className="font-display text-3xl md:text-4xl font-normal text-[#14121B] leading-tight">
              {currentProduct.name}
            </h1>

            {/* Dynamic Animated Price Display */}
            <div className="mt-4 flex items-baseline justify-between gap-4 pb-6 border-b border-[#14121B]/12 overflow-hidden">
              <div className="text-2xl font-medium tabular-nums text-[#14121B]">
                <AnimatePresence mode="popLayout" initial={false}>
                  <motion.span
                    key={unitPrice}
                    initial={{ y: -10, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: 10, opacity: 0 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="inline-block"
                  >
                    {formatPrice(unitPrice)}
                  </motion.span>
                </AnimatePresence>
              </div>
              <span className="text-xs text-[#5B566B]">{activeMetal.label}</span>
            </div>

            <p className="mt-5 text-sm text-[#5B566B] leading-[1.65]">
              {currentProduct.description}
            </p>

            {/* Metal Selector with Smooth Sliding Indicator */}
            <div className="mt-6">
              <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#5B566B] mb-2.5">
                Select Metal
              </p>
              <div className="flex flex-wrap gap-2">
                {currentProduct.metalVariants.map((variant) => {
                  const selected = variant.id === activeMetal.id;
                  return (
                    <motion.button
                      key={variant.id}
                      type="button"
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => setSelectedMetalId(variant.id)}
                      aria-pressed={selected}
                      className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'text-[#F8F6FC] border border-[#14121B]'
                          : 'glass-subtle-inner text-[#14121B]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="activeMetalIndicator"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#14121B] z-0"
                        />
                      )}
                      <span
                        className="relative z-10 w-3 h-3 rounded-full border border-black/20"
                        style={{ backgroundColor: variant.swatchHex }}
                      />
                      <span className="relative z-10">{variant.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Size Selector with Smooth Sliding Indicator */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2.5">
                <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#5B566B]">
                  Select Size
                </p>
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(true)}
                  className="inline-flex items-center gap-1 text-[11px] text-[#14121B] underline hover:no-underline cursor-pointer transition-opacity hover:opacity-80"
                >
                  <HelpCircle className="w-3 h-3" />
                  <span>Size Guide</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {currentProduct.sizes.map((size) => {
                  const selected = size === selectedSize;
                  return (
                    <motion.button
                      key={size}
                      type="button"
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.94 }}
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={selected}
                      className={`relative px-4 py-2 rounded-full text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                        selected
                          ? 'text-[#F8F6FC] border border-[#14121B]'
                          : 'glass-subtle-inner text-[#14121B]'
                      }`}
                    >
                      {selected && (
                        <motion.span
                          layoutId="activeSizePill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-full bg-[#14121B] z-0"
                        />
                      )}
                      <span className="relative z-10">{size}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Custom 3D Laser Engraving with live feedback */}
            {currentProduct.engravable && (
              <div className={`mt-6 p-4 rounded-2xl transition-all duration-300 ${
                engravingText.trim()
                  ? 'liquid-glass-inner border-[#14121B]/25 ring-2 ring-[#C7B8EA]/40'
                  : 'liquid-glass-inner'
              }`}>
                <div className="flex items-center justify-between mb-2">
                  <label
                    htmlFor="detail-engraving-input"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.16em] uppercase text-[#14121B]"
                  >
                    <span>Custom Engraving (Live 3D Preview)</span>
                    {engravingText.trim() && (
                      <Sparkles className="w-3.5 h-3.5 text-[#5B566B] animate-pulse" />
                    )}
                  </label>
                  <span className="text-[11px] tabular-nums text-[#5B566B]">
                    {engravingText.length}/12
                  </span>
                </div>
                <input
                  id="detail-engraving-input"
                  type="text"
                  maxLength={12}
                  value={engravingText}
                  onChange={(e) => setEngravingText(e.target.value)}
                  placeholder="Type up to 12 letters"
                  className="w-full px-4 py-2.5 rounded-xl bg-white/75 border border-[#14121B]/15 text-sm tracking-[0.08em] uppercase text-[#14121B] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#5B566B]/60 focus:outline-none focus:border-[#14121B] transition-shadow"
                />
                <p className="mt-2 text-[11px] text-[#5B566B]">
                  {currentProduct.category === 'Watches'
                    ? 'Your text will be laser-engraved onto the rear solid gold caseback.'
                    : 'Your text will be laser-engraved onto the solid metal clasp bar.'}
                </p>
              </div>
            )}
          </div>

          {/* Primary Action Button with Dynamic Micro-Motion */}
          <div className="space-y-4 pt-2">
            <motion.button
              type="button"
              whileHover={{ scale: 1.015 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleAdd}
              className="metallic-glint w-full py-4 px-6 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#272334] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              {buttonState === 'added' ? (
                <>
                  <Check className="w-4 h-4 text-[#C7B8EA]" aria-hidden="true" />
                  <span>Added to Bag</span>
                </>
              ) : buttonState === 'adding' ? (
                <>
                  <Sparkles className="w-4 h-4 text-[#C7B8EA] animate-spin" aria-hidden="true" />
                  <span>Adding...</span>
                </>
              ) : (
                <span>Add to Bag · {formatPrice(unitPrice)}</span>
              )}
            </motion.button>

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-2 pt-4 border-t border-[#14121B]/8 text-center text-[10px] text-[#5B566B]">
              <motion.div whileHover={{ y: -2 }} className="flex flex-col items-center gap-1 cursor-default">
                <ShieldCheck className="w-4 h-4 text-[#14121B]" />
                <span>100% Solid Metal</span>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} className="flex flex-col items-center gap-1 cursor-default">
                <Truck className="w-4 h-4 text-[#14121B]" />
                <span>Free Insured Shipping</span>
              </motion.div>
              <motion.div whileHover={{ y: -2 }} className="flex flex-col items-center gap-1 cursor-default">
                <Clock className="w-4 h-4 text-[#14121B]" />
                <span>30-Day Returns</span>
              </motion.div>
            </div>
          </div>
        </div>
      </div>

      {/* Specifications & Craft Details */}
      <div className="mt-16 md:mt-24 pt-12 border-t border-[#14121B]/12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-4">
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
              Specifications
            </p>
            <h2 className="font-display text-3xl font-normal text-[#14121B]">
              Made with precision.
            </h2>
          </div>

          <div className="md:col-span-8">
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs">
              <div className="p-4 rounded-2xl liquid-glass-surface">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                  Metal Hallmark
                </dt>
                <dd className="font-medium text-[#14121B] text-sm">
                  {currentProduct.hallmark} · Certified
                </dd>
              </div>

              <div className="p-4 rounded-2xl liquid-glass-surface">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                  Metal Weight
                </dt>
                <dd className="font-medium text-[#14121B] text-sm">
                  {currentProduct.weightGrams ? `${currentProduct.weightGrams} grams` : 'Solid cast metal'}
                </dd>
              </div>

              <div className="p-4 rounded-2xl liquid-glass-surface">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                  {currentProduct.category === 'Watches'
                    ? 'Movement & Crystal'
                    : currentProduct.category === 'Rings'
                      ? 'Architecture & Profile'
                      : 'Lock & Clasp Mechanism'}
                </dt>
                <dd className="font-medium text-[#14121B] text-sm">
                  {currentProduct.geometryPreset === 'watch-skeleton'
                    ? 'Open-worked mechanical calibre · Sapphire crystal'
                    : currentProduct.geometryPreset === 'watch-chrono'
                      ? 'Column-wheel chronograph · Tachymeter · Sapphire'
                      : currentProduct.geometryPreset === 'watch-tank'
                        ? 'Slim Swiss calibre · Cabochon crown · Sapphire'
                        : currentProduct.geometryPreset === 'watch-dress'
                          ? 'Ultra-slim Swiss automatic · Domed sapphire'
                          : currentProduct.category === 'Rings'
                            ? 'Comfort-fit sculpted band · Solid hallmark shank'
                            : currentProduct.category === 'Earrings'
                              ? 'Precision hinged post & secure closure'
                              : currentProduct.geometryPreset === 'carabiner-chain' ||
                                  currentProduct.geometryPreset === 'chain-ring-set'
                                ? 'Threaded screw-lock carabiner gate'
                                : 'Precision forged box & swivel clasp'}
                </dd>
              </div>

              <div className="p-4 rounded-2xl liquid-glass-surface">
                <dt className="text-[11px] uppercase tracking-[0.14em] text-[#5B566B] mb-1">
                  Gift Box Included
                </dt>
                <dd className="font-medium text-[#14121B] text-sm">
                  Velvet case & polishing cloth included
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </div>

      {/* Related Pieces Carousel */}
      {relatedPieces.length > 0 && (
        <div className="mt-20 pt-12 border-t border-[#14121B]/12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-display text-3xl font-normal text-[#14121B]">
              You May Also Like
            </h2>
            <button
              type="button"
              onClick={() => onNavigateShop()}
              className="text-xs font-medium tracking-[0.08em] uppercase text-[#14121B] underline hover:no-underline cursor-pointer"
            >
              View Shop
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {relatedPieces.map((p) => (
              <div
                key={p.id}
                onClick={() => onNavigateProduct(p.id)}
                className="group p-4 rounded-2xl liquid-glass-surface liquid-glass-interactive transition-all duration-300 cursor-pointer"
              >
                <div className="aspect-[4/3] rounded-xl overflow-hidden bg-[#15121D] mb-3">
                  {p.images[0] ? (
                    <img
                      src={p.images[0]}
                      alt={p.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <ProductFallbackArt product={p} />
                  )}
                </div>
                <p className="text-[11px] uppercase tracking-[0.12em] text-[#5B566B]">
                  {p.category}
                </p>
                <h3 className="font-display text-xl text-[#14121B] group-hover:opacity-75 transition-opacity">
                  {p.name}
                </h3>
                <p className="text-xs font-medium tabular-nums text-[#14121B] mt-1">
                  {formatPrice(p.basePrice)}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ring & Chain Sizing Chart Modal with Smooth Fade & Scale */}
      <AnimatePresence>
        {sizeChartOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            role="dialog"
            aria-modal="true"
            aria-label="Ring and Chain Sizing Chart"
            className="fixed inset-0 z-[100] bg-[#14121B]/45 backdrop-blur-[6px] flex items-center justify-center p-4"
            onClick={() => setSizeChartOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl liquid-glass-modal p-6 md:p-8 space-y-5"
            >
              <div className="flex items-center justify-between">
                <h3 className="font-display text-2xl text-[#14121B]">
                  Ring & Chain Sizing Chart
                </h3>
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(false)}
                  className="w-8 h-8 rounded-full border border-[#14121B]/15 flex items-center justify-center text-xs text-[#14121B] hover:bg-[#ECE6F5] cursor-pointer transition-colors"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-[#5B566B] leading-relaxed">
                Measure the inside diameter of an existing ring in millimeters, or use a soft tape to measure chain drop from your collarbone.
              </p>

              <div className="overflow-x-auto rounded-xl border border-[#14121B]/10">
                <table className="w-full text-xs text-left">
                  <thead className="bg-[#ECE6F5] text-[#14121B]">
                    <tr>
                      <th className="p-2.5 font-medium">US Size</th>
                      <th className="p-2.5 font-medium">UK</th>
                      <th className="p-2.5 font-medium">EU</th>
                      <th className="p-2.5 font-medium">Inside Diameter</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#14121B]/8">
                    {RING_SIZES_CHART.map((row) => (
                      <tr key={row.usSize} className="hover:bg-[#F8F6FC]">
                        <td className="p-2.5 font-medium">{row.usSize}</td>
                        <td className="p-2.5 text-[#5B566B]">{row.ukSize}</td>
                        <td className="p-2.5 text-[#5B566B]">{row.euSize}</td>
                        <td className="p-2.5 tabular-nums text-[#14121B]">{row.diameterMm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setSizeChartOpen(false)}
                  className="w-full py-2.5 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium uppercase tracking-[0.1em] cursor-pointer hover:bg-[#272334] transition-colors"
                >
                  Close Sizing Guide
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
