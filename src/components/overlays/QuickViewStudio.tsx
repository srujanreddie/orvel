import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Box, Check, Image as ImageIcon, Sparkles, X } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import type { Product } from '../../types/store';
import { calculateUnitPrice } from '../../utils/storeLogic';
import { StudioTurntable3D } from '../three/StudioTurntable3D';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';

interface QuickViewStudioProps {
  product: Product | null;
  onClose: () => void;
}

export function QuickViewStudio({ product, onClose }: QuickViewStudioProps) {
  const { formatPrice } = useStoreData();
  const { addToCart, setIsOpen: setCartOpen } = useCart();

  const [selectedMetalId, setSelectedMetalId] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [engravingText, setEngravingText] = useState<string>('');
  const [mediaMode, setMediaMode] = useState<'3d' | 'photo'>('3d');
  const [buttonState, setButtonState] = useState<'idle' | 'adding' | 'added'>('idle');

  useEffect(() => {
    if (!product) return;
    setSelectedMetalId(product.metalVariants[0]?.id ?? '');
    setSelectedSize(product.sizes[0] ?? 'Standard');
    setEngravingText('');
    setMediaMode('3d');
    setButtonState('idle');
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, onClose]);

  const activeMetal =
    product?.metalVariants.find((v) => v.id === selectedMetalId) ??
    product?.metalVariants[0];
  const unitPrice =
    product && activeMetal ? calculateUnitPrice(product.basePrice, activeMetal) : 0;

  const handleAdd = () => {
    if (!product || !activeMetal || buttonState !== 'idle') return;
    setButtonState('adding');
    addToCart({
      product,
      metalVariantId: activeMetal.id,
      size: selectedSize,
      engravingText: product.engravable ? engravingText : '',
      quantity: 1,
    });
    window.setTimeout(() => {
      setButtonState('added');
      window.setTimeout(() => {
        onClose();
        setCartOpen(true);
      }, 320);
    }, 150);
  };

  return (
    <AnimatePresence>
      {product && activeMetal && (
        <motion.div
          key="quickview-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] bg-[#14121B]/48 backdrop-blur-[6px] flex items-center justify-center p-4 md:p-8"
        >
          <motion.div
            key="quickview-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="quickview-title"
            data-testid="quickview-studio-modal"
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-5xl rounded-2xl overflow-hidden liquid-glass-modal text-[#14121B] grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product details"
              className="absolute top-4 right-4 z-30 w-10 h-10 rounded-full hud-surface-light flex items-center justify-center text-[#14121B] hover:bg-[#14121B] hover:text-[#F8F6FC] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>

            {/* Left: Interactive 360° 3D Studio + Studio Photo Toggle */}
            <div className="lg:col-span-7 relative h-[340px] sm:h-[420px] lg:h-[580px] bg-[radial-gradient(circle_at_50%_42%,#2A243B_0%,#15121D_62%,#0B0910_100%)] border-b lg:border-b-0 lg:border-r border-[#C7B8EA]/18">
              {mediaMode === '3d' || product.images.length === 0 ? (
                <WebGLErrorBoundary>
                  <StudioTurntable3D
                    geometryPreset={product.geometryPreset}
                    activeMetal={activeMetal}
                    engravingText={product.engravable ? engravingText : ''}
                  />
                </WebGLErrorBoundary>
              ) : (
                <img
                  src={product.images[0]}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              )}

              {product.images.length > 0 && (
                <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 pointer-events-none">
                  <span className="px-3 py-1.5 rounded-full hud-surface-dark text-[10px] tracking-[0.16em] uppercase text-[#D7D5E2]">
                    {mediaMode === '3d' ? 'Drag to Turn · Scroll to Zoom' : product.hallmark}
                  </span>

                  <div className="inline-flex items-center p-1 rounded-full hud-surface-dark pointer-events-auto shadow-sm">
                    <button
                      type="button"
                      onClick={() => setMediaMode('3d')}
                      className={`relative inline-flex items-center gap-1 px-3 py-1 rounded-full text-[11px] font-medium uppercase tracking-[0.06em] cursor-pointer transition-colors ${
                        mediaMode === '3d'
                          ? 'text-[#14121B]'
                          : 'text-[#D7D5E2] hover:text-white'
                      }`}
                    >
                      {mediaMode === '3d' && (
                        <motion.span
                          layoutId="quickViewMediaPill"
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
                        mediaMode === 'photo'
                          ? 'text-[#14121B]'
                          : 'text-[#D7D5E2] hover:text-white'
                      }`}
                    >
                      {mediaMode === 'photo' && (
                        <motion.span
                          layoutId="quickViewMediaPill"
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
                </div>
              )}
            </div>

            {/* Right: Contiguous Purchase Module */}
            <div className="lg:col-span-5 p-6 md:p-8 overflow-y-auto flex flex-col justify-between gap-6 bg-white/24">
              <div>
                <div className="flex items-center justify-between gap-3 pr-12 text-[11px] tracking-[0.18em] uppercase text-[#5B566B] mb-2">
                  <span>
                    {product.category} · {product.sku}
                  </span>
                  {product.weightGrams ? (
                    <span className="tabular-nums">{product.weightGrams}g</span>
                  ) : null}
                </div>

                <h2
                  id="quickview-title"
                  className="font-display text-3xl md:text-4xl font-normal text-[#14121B] leading-tight"
                >
                  {product.name}
                </h2>

                <div className="mt-3 flex items-baseline justify-between gap-4 pb-5 border-b border-[#14121B]/12 overflow-hidden">
                  <div
                    data-testid="quickview-price"
                    className="text-xl font-medium tabular-nums text-[#14121B]"
                  >
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={unitPrice}
                        initial={{ y: -8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 8, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                        className="inline-block"
                      >
                        {formatPrice(unitPrice)}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                  <span className="text-xs text-[#5B566B]">{activeMetal.label}</span>
                </div>

                <p className="mt-4 text-sm text-[#5B566B] leading-[1.65]">
                  {product.description}
                </p>

                {/* Live PBR Metal Finish Selector */}
                <div className="mt-6">
                  <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#5B566B] mb-2.5">
                    Metal
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.metalVariants.map((variant) => {
                      const selected = variant.id === activeMetal.id;
                      return (
                        <motion.button
                          key={variant.id}
                          type="button"
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => setSelectedMetalId(variant.id)}
                          data-testid={`metal-option-${variant.id}`}
                          aria-pressed={selected}
                          className={`relative inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                            selected
                              ? 'text-[#F8F6FC] border border-[#14121B]'
                              : 'glass-subtle-inner text-[#14121B]'
                          }`}
                        >
                          {selected && (
                            <motion.span
                              layoutId="quickViewMetalPill"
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

                {/* Size Selector */}
                <div className="mt-5">
                  <p className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#5B566B] mb-2.5">
                    Size
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {product.sizes.map((size) => {
                      const selected = size === selectedSize;
                      return (
                        <motion.button
                          key={size}
                          type="button"
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.94 }}
                          onClick={() => setSelectedSize(size)}
                          aria-pressed={selected}
                          className={`relative px-3.5 py-1.5 rounded-full text-xs font-medium tabular-nums transition-colors cursor-pointer ${
                            selected
                              ? 'text-[#F8F6FC] border border-[#14121B]'
                              : 'glass-subtle-inner text-[#14121B]'
                          }`}
                        >
                          {selected && (
                            <motion.span
                              layoutId="quickViewSizePill"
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

                {/* Real-Time 3D Clasp Engraving */}
                {product.engravable && (
                  <div className="mt-5">
                    <div className="flex items-center justify-between mb-2">
                      <label
                        htmlFor="studio-engraving-input"
                        className="text-[11px] font-medium tracking-[0.16em] uppercase text-[#5B566B]"
                      >
                        Add Name or Date (3D Preview)
                      </label>
                      <span className="text-[11px] tabular-nums text-[#5B566B]">
                        {engravingText.length}/12
                      </span>
                    </div>
                    <input
                      id="studio-engraving-input"
                      type="text"
                      maxLength={12}
                      value={engravingText}
                      onChange={(e) => setEngravingText(e.target.value)}
                      placeholder="Type up to 12 letters"
                      className="w-full px-4 py-2.5 rounded-xl bg-white/72 border border-[#14121B]/15 text-sm tracking-[0.08em] uppercase text-[#14121B] placeholder:normal-case placeholder:tracking-normal placeholder:text-[#5B566B]/60 focus:outline-none focus:border-[#14121B]"
                    />
                  </div>
                )}
              </div>

              {/* Primary Add to Bag CTA */}
              <button
                type="button"
                onClick={handleAdd}
                data-testid="quickview-add-to-bag"
                className="metallic-glint w-full py-4 px-6 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#272334] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {buttonState === 'added' ? (
                  <>
                    <Check className="w-4 h-4 text-[#C7B8EA]" aria-hidden="true" />
                    <span>Added to Bag</span>
                  </>
                ) : buttonState === 'adding' ? (
                  <>
                    <Sparkles className="w-4 h-4 text-[#C7B8EA]" aria-hidden="true" />
                    <span>Adding...</span>
                  </>
                ) : (
                  <span>Add to Bag · {formatPrice(unitPrice)}</span>
                )}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
