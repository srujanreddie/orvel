import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Plus, RotateCcw } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import type { Product } from '../../types/store';
import { calculateUnitPrice } from '../../utils/storeLogic';
import { ProductFallbackArt } from '../common/ProductFallbackArt';
import { TiltGlintCard } from '../motion/TiltGlintCard';

interface CollectionGridProps {
  onOpenQuickView: (product: Product) => void;
}

export function CollectionGrid({ onOpenQuickView }: CollectionGridProps) {
  const {
    products,
    categories,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    filteredProducts,
    formatPrice,
    currency,
    toggleCurrency,
  } = useStoreData();
  const { addToCart, setIsOpen } = useCart();
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleQuickAdd = (product: Product) => {
    const defaultMetal = product.metalVariants[0]?.id ?? 'silver-925';
    const defaultSize = product.sizes[0] ?? 'Standard';
    addToCart({
      product,
      metalVariantId: defaultMetal,
      size: defaultSize,
      engravingText: '',
      quantity: 1,
    });
    setIsOpen(true);
  };

  return (
    <section
      id="collection"
      data-testid="collection-section"
      className="py-16 md:py-24 px-6 md:px-10 bg-[#F8F6FC]/32 text-[#14121B]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#14121B]/12">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
              Our Jewelry · {products.length} Pieces
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
              Shop Jewelry
            </h2>
          </div>

          <button
            type="button"
            onClick={toggleCurrency}
            className="self-start md:self-auto px-4 py-2 rounded-full liquid-glass-pill text-xs font-medium tabular-nums tracking-[0.06em] uppercase text-[#5B566B] hover:text-[#14121B] whitespace-nowrap cursor-pointer"
          >
            Currency: {currency}
          </button>
        </div>

        {/* Animated Shared-Element Category Filter Tabs */}
        <div className="mt-7 flex flex-wrap items-center justify-between gap-4">
          <div
            role="tablist"
            aria-label="Filter jewelry by category"
            className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full liquid-glass-pill"
          >
            {categories.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  role="tab"
                  aria-selected={isActive}
                  type="button"
                  onClick={() => setActiveCategory(cat)}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-medium tracking-[0.04em] whitespace-nowrap transition-colors cursor-pointer ${
                    isActive ? 'text-[#F8F6FC]' : 'text-[#5B566B] hover:text-[#14121B]'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeTabPill"
                      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute inset-0 rounded-full bg-[#14121B] z-0"
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </button>
              );
            })}
          </div>

          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="inline-flex items-center gap-1.5 text-xs text-[#5B566B] hover:text-[#14121B] cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear search &ldquo;{searchQuery}&rdquo;</span>
            </button>
          )}
        </div>

        {/* Empty Filter State */}
        {filteredProducts.length === 0 ? (
          <div className="mt-10 py-14 text-center rounded-2xl liquid-glass-surface">
            <p className="font-display text-2xl text-[#14121B] mb-2">
              No items found.
            </p>
            <p className="text-sm text-[#5B566B] mb-6">
              Clear your filters to see all jewelry.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveCategory('All');
                setSearchQuery('');
              }}
              className="px-5 py-2.5 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs uppercase tracking-[0.12em] cursor-pointer"
            >
              Show All
            </button>
          </div>
        ) : (
          <motion.div
            layout
            data-testid="product-grid"
            className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => {
                const baseVariant = product.metalVariants[0];
                const displayPrice = calculateUnitPrice(product.basePrice, baseVariant);
                const hasPrimaryImg = product.images.length > 0;
                const hasSecondaryImg = product.images.length > 1;
                const isHovered = hoveredId === product.id;

                return (
                  <motion.article
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 18, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    data-testid={`product-card-${product.id}`}
                    onMouseEnter={() => setHoveredId(product.id)}
                    onMouseLeave={() => setHoveredId(null)}
                  >
                    <TiltGlintCard className="rounded-2xl liquid-glass-surface liquid-glass-interactive overflow-hidden flex flex-col">
                      {/* Studio Photography (4:3 Ratio) */}
                      <div
                        onClick={() => onOpenQuickView(product)}
                        className="relative aspect-[4/3] w-full overflow-hidden bg-[#15121D] cursor-pointer"
                      >
                        {hasPrimaryImg ? (
                          <>
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              className={`w-full h-full object-cover transition-all duration-500 ${
                                hasSecondaryImg && isHovered
                                  ? 'opacity-0 scale-105'
                                  : 'opacity-100 group-hover:scale-[1.04]'
                              }`}
                            />
                            {hasSecondaryImg && (
                              <img
                                src={product.images[1]}
                                alt={`${product.name} detail view`}
                                referrerPolicy="no-referrer"
                                className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-500 ${
                                  isHovered ? 'opacity-100' : 'opacity-0'
                                }`}
                              />
                            )}
                          </>
                        ) : (
                          <ProductFallbackArt product={product} />
                        )}
                      </div>

                      {/* Clean Product Info & Actions */}
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.14em] uppercase text-[#5B566B] mb-1.5">
                            <span>
                              {product.category} · {product.hallmark}
                            </span>
                            <span className="tabular-nums">{product.sku}</span>
                          </div>

                          <div className="flex items-baseline justify-between gap-3">
                            <h3 className="font-display text-2xl font-normal text-[#14121B] leading-tight">
                              <button
                                type="button"
                                onClick={() => onOpenQuickView(product)}
                                className="text-left hover:opacity-75 transition-opacity cursor-pointer"
                              >
                                {product.name}
                              </button>
                            </h3>
                            <span className="text-sm font-medium tabular-nums text-[#14121B] shrink-0">
                              {formatPrice(displayPrice)}
                            </span>
                          </div>

                          <p className="mt-1.5 text-xs text-[#5B566B] line-clamp-2 leading-relaxed">
                            {product.shortSpec}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 pt-3 border-t border-[#14121B]/8">
                          <button
                            type="button"
                            onClick={() => onOpenQuickView(product)}
                            className="glass-subtle-inner flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-full text-[#14121B] text-xs font-medium tracking-[0.06em] uppercase cursor-pointer whitespace-nowrap"
                          >
                            <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>3D View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            aria-label={`Add ${product.name} to bag`}
                            data-testid={`quick-add-${product.id}`}
                            className="metallic-glint inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.06em] uppercase hover:bg-[#272334] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Add to Bag</span>
                          </button>
                        </div>
                      </div>
                    </TiltGlintCard>
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </section>
  );
}
