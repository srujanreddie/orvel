import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Eye, Plus, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import type { Product } from '../../types/store';
import { calculateUnitPrice } from '../../utils/storeLogic';
import { ProductFallbackArt } from '../common/ProductFallbackArt';
import { TiltGlintCard } from '../motion/TiltGlintCard';

interface ShopPageProps {
  onNavigateProduct: (productId: string) => void;
  onOpenQuickView: (product: Product) => void;
}

export function ShopPage({ onNavigateProduct, onOpenQuickView }: ShopPageProps) {
  const {
    products,
    categories,
    activeCategory,
    setActiveCategory,
    searchQuery,
    setSearchQuery,
    formatPrice,
    currency,
    toggleCurrency,
  } = useStoreData();
  const { addToCart, setIsOpen: setCartOpen } = useCart();

  const [sortBy, setSortBy] = useState<'featured' | 'price-asc' | 'price-desc'>('featured');
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const processedProducts = useMemo(() => {
    let result = products.filter((p) => {
      const matchesCategory =
        activeCategory === 'All' || p.category.toLowerCase() === activeCategory.toLowerCase();
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortSpec.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.hallmark.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });

    if (sortBy === 'price-asc') {
      result = [...result].sort((a, b) => a.basePrice - b.basePrice);
    } else if (sortBy === 'price-desc') {
      result = [...result].sort((a, b) => b.basePrice - a.basePrice);
    }

    return result;
  }, [products, activeCategory, searchQuery, sortBy]);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    const defaultMetal = product.metalVariants[0]?.id ?? 'silver-925';
    const defaultSize = product.sizes[0] ?? 'Standard';
    addToCart({
      product,
      metalVariantId: defaultMetal,
      size: defaultSize,
      engravingText: '',
      quantity: 1,
    });
    setCartOpen(true);
  };

  return (
    <div className="pt-24 pb-20 px-6 md:px-10 max-w-7xl mx-auto min-h-[85vh]">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#14121B]/12">
        <div>
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
            Fine Jewelry Catalog · {products.length} Pieces
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
            Shop All Jewelry
          </h1>
          <p className="mt-2 text-sm text-[#5B566B] leading-relaxed max-w-xl">
            Crafted in solid 18k yellow, rose, and white gold, 925 sterling silver, and 950 platinum — spanning fine jewelry and Swiss-inspired timepieces.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto">
          <button
            type="button"
            onClick={toggleCurrency}
            className="px-4 py-2 rounded-full liquid-glass-pill text-xs font-medium tabular-nums tracking-[0.06em] uppercase text-[#5B566B] hover:text-[#14121B] whitespace-nowrap cursor-pointer"
          >
            Currency: {currency}
          </button>
        </div>
      </div>

      {/* Filter and Sort Toolbar */}
      <div className="mt-8 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        {/* Category Pills */}
        <div
          role="tablist"
          aria-label="Filter jewelry by category"
          className="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-full liquid-glass-pill overflow-x-auto"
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
                    layoutId="shopActiveCategoryPill"
                    transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 rounded-full bg-[#14121B] z-0"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Search & Sort Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 text-[#5B566B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search pieces..."
              className="w-full pl-9 pr-4 py-2 rounded-full liquid-glass-pill text-xs text-[#14121B] placeholder:text-[#5B566B]/60 focus:outline-none focus:border-[#14121B]"
            />
          </div>

          <div className="flex items-center gap-2 liquid-glass-pill rounded-full px-3 py-1.5 text-xs text-[#14121B]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#5B566B]" />
            <label htmlFor="shop-sort-select" className="sr-only">
              Sort by
            </label>
            <select
              id="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              className="bg-transparent text-xs text-[#14121B] focus:outline-none cursor-pointer"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Query Reset Badge */}
      {searchQuery && (
        <div className="mt-4 flex items-center gap-2">
          <span className="text-xs text-[#5B566B]">
            Showing results for &ldquo;{searchQuery}&rdquo; ({processedProducts.length} items)
          </span>
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="inline-flex items-center gap-1 text-xs text-[#14121B] underline hover:no-underline cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Clear search</span>
          </button>
        </div>
      )}

      {/* Product Grid */}
      {processedProducts.length === 0 ? (
        <div className="mt-12 py-16 text-center rounded-2xl liquid-glass-surface p-8">
          <p className="font-display text-2xl text-[#14121B] mb-2">
            No jewelry matches your filter.
          </p>
          <p className="text-sm text-[#5B566B] mb-6 max-w-sm mx-auto">
            Try resetting your category or search query to browse our complete collection.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('All');
              setSearchQuery('');
            }}
            className="px-6 py-2.5 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs uppercase tracking-[0.12em] cursor-pointer"
          >
            Show All Pieces
          </button>
        </div>
      ) : (
        <motion.div
          layout
          data-testid="shop-product-grid"
          className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          <AnimatePresence mode="popLayout">
            {processedProducts.map((product) => {
              const baseVariant = product.metalVariants[0];
              const displayPrice = calculateUnitPrice(product.basePrice, baseVariant);
              const hasPrimaryImg = product.images.length > 0;
              const hasSecondaryImg = product.images.length > 1;
              const isHovered = hoveredId === product.id;

              return (
                <motion.article
                  key={product.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  onMouseEnter={() => setHoveredId(product.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <TiltGlintCard className="rounded-2xl liquid-glass-surface liquid-glass-interactive overflow-hidden flex flex-col">
                    <div
                      onClick={() => onNavigateProduct(product.id)}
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
                              onClick={() => onNavigateProduct(product.id)}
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
                          onClick={(e) => handleQuickAdd(e, product)}
                          aria-label={`Add ${product.name} to bag`}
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
  );
}
