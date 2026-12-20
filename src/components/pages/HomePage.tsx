import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Box, Eye, Plus, RotateCw, Sparkles } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import type { Product } from '../../types/store';
import { calculateUnitPrice } from '../../utils/storeLogic';
import { ProductFallbackArt } from '../common/ProductFallbackArt';
import { TiltGlintCard } from '../motion/TiltGlintCard';
import { HeroEditorial } from '../sections/HeroEditorial';
import { CraftStory } from '../sections/CraftStory';
import { CustomerReviews } from '../sections/CustomerReviews';
import { StyleGuide } from '../sections/StyleGuide';
import { FaqAccordion } from '../sections/FaqAccordion';
import { StudioTurntable3D } from '../three/StudioTurntable3D';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';

interface HomePageProps {
  scrollVelocityRef: React.MutableRefObject<number>;
  paused: boolean;
  onNavigateShop: (category?: string) => void;
  onNavigateProduct: (productId: string) => void;
  onOpenQuickView: (product: Product) => void;
}

const FEATURED_HOME_IDS = ['orv-chrono-watch', 'orv-gold-herringbone', 'orv-carabiner-chain'];
const NEW_RELEASE_IDS = new Set([
  'orv-dress-watch',
  'orv-chrono-watch',
  'orv-tank-watch',
  'orv-skeleton-watch',
  'orv-gold-herringbone',
  'orv-gold-huggies',
  'orv-gold-signet',
  'orv-gold-rope',
  'orv-gold-medallion',
  'orv-gold-croissant',
]);

export function HomePage({
  scrollVelocityRef,
  paused,
  onNavigateShop,
  onNavigateProduct,
  onOpenQuickView,
}: HomePageProps) {
  const { products, formatPrice } = useStoreData();
  const { addToCart, setIsOpen: setCartOpen } = useCart();
  const showcaseStageRef = useRef<HTMLDivElement | null>(null);
  const [atelierMounted, setAtelierMounted] = useState(false);

  useEffect(() => {
    const el = showcaseStageRef.current;
    if (!el || atelierMounted) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setAtelierMounted(true);
          observer.disconnect();
        }
      },
      { rootMargin: '550px 0px' },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [atelierMounted]);

  // Top 3 featured spotlight items showcasing new Horology, 18k Gold, and signature Silver
  const bestSellers = useMemo(() => {
    const picked = FEATURED_HOME_IDS.map((id) => products.find((p) => p.id === id)).filter(
      (p): p is Product => Boolean(p),
    );
    return picked.length === 3 ? picked : products.slice(0, 3);
  }, [products]);

  // All 10 new Horology & 18k Gold pieces for interactive Home 3D showcase
  const newCollection = useMemo(() => {
    const filtered = products.filter((p) => NEW_RELEASE_IDS.has(p.id));
    return filtered.length > 0 ? filtered : products;
  }, [products]);

  const [showcaseFilter, setShowcaseFilter] = useState<'all' | 'watches' | 'gold'>('all');
  const [selectedPieceId, setSelectedPieceId] = useState<string>('orv-dress-watch');
  const [selectedMetalId, setSelectedMetalId] = useState<string>('yellow-gold-18k');

  const filteredShowcasePieces = useMemo(() => {
    if (showcaseFilter === 'watches') {
      return newCollection.filter((p) => p.category === 'Watches');
    }
    if (showcaseFilter === 'gold') {
      return newCollection.filter((p) => p.category !== 'Watches');
    }
    return newCollection;
  }, [newCollection, showcaseFilter]);

  const activeShowcaseProduct = useMemo(() => {
    return (
      filteredShowcasePieces.find((p) => p.id === selectedPieceId) ??
      filteredShowcasePieces[0] ??
      newCollection[0]
    );
  }, [filteredShowcasePieces, selectedPieceId, newCollection]);

  const activeShowcaseMetal = useMemo(() => {
    if (!activeShowcaseProduct) return undefined;
    return (
      activeShowcaseProduct.metalVariants.find((m) => m.id === selectedMetalId) ??
      activeShowcaseProduct.metalVariants[0]
    );
  }, [activeShowcaseProduct, selectedMetalId]);

  const handleQuickAdd = (
    e: React.MouseEvent,
    product: Product,
    metalVariantId?: string,
  ) => {
    e.stopPropagation();
    const defaultMetal = metalVariantId ?? product.metalVariants[0]?.id ?? 'silver-925';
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
    <div>
      {/* 1. Interactive 3D Hero */}
      <HeroEditorial
        scrollVelocityRef={scrollVelocityRef}
        paused={paused}
        onExploreCollection={() => onNavigateShop()}
        onOpenStudioPreview={(product) => onOpenQuickView(product)}
      />

      {/* 2. Best Sellers Spotlight */}
      <section
        id="best-sellers"
        data-testid="best-sellers-section"
        className="py-16 md:py-24 px-6 md:px-10 bg-[#F8F6FC]/32 text-[#14121B]"
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#14121B]/12">
            <div>
              <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
                Featured Highlights
              </p>
              <h2 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
                Best Sellers
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigateShop()}
              className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.1em] uppercase text-[#14121B] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap self-start md:self-auto"
            >
              <span>View All {products.length} Pieces</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-8">
            {bestSellers.map((product) => {
              const baseVariant = product.metalVariants[0];
              const displayPrice = calculateUnitPrice(product.basePrice, baseVariant);
              const isNewRelease = NEW_RELEASE_IDS.has(product.id);

              return (
                <article key={product.id} className="group">
                  <TiltGlintCard className="rounded-2xl liquid-glass-surface liquid-glass-interactive overflow-hidden flex flex-col">
                    <div
                      onClick={() => onNavigateProduct(product.id)}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-[#15121D] cursor-pointer"
                    >
                      {product.images[0] ? (
                        <img
                          src={product.images[0]}
                          alt={product.name}
                          loading="lazy"
                          decoding="async"
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <ProductFallbackArt product={product} />
                      )}
                      <span className="absolute top-3 left-3 px-3 py-1 rounded-full hud-surface-dark text-[#F8F6FC] text-[10px] tracking-[0.14em] uppercase font-medium">
                        {isNewRelease ? 'New Release' : 'Best Seller'}
                      </span>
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
                </article>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => onNavigateShop()}
              className="px-8 py-3.5 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#272334] transition-colors inline-flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Explore Complete Collection</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>

      {/* 3. Interactive New Collection 3D Atelier Showcase */}
      {activeShowcaseProduct && activeShowcaseMetal && (
        <section
          id="new-collection-3d"
          data-testid="home-3d-showcase"
          className="py-16 md:py-24 px-6 md:px-10 bg-gradient-to-b from-[#F8F6FC]/28 to-[#ECE6F5]/44 text-[#14121B] border-t border-[#14121B]/10"
        >
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
              <div>
                <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
                  Horology &amp; 18k Solid Gold
                </p>
                <h2 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
                  New 3D Atelier Releases
                </h2>
              </div>

              <div
                role="tablist"
                aria-label="Filter new 3D releases"
                className="inline-flex items-center gap-1.5 p-1.5 rounded-full glass-pill self-start md:self-auto"
              >
                {(
                  [
                    { key: 'all', label: `All (${newCollection.length})` },
                    { key: 'watches', label: 'Watches (4)' },
                    { key: 'gold', label: '18k Gold (6)' },
                  ] as const
                ).map((tab) => {
                  const active = showcaseFilter === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => {
                        setShowcaseFilter(tab.key);
                        const nextList =
                          tab.key === 'watches'
                            ? newCollection.filter((p) => p.category === 'Watches')
                            : tab.key === 'gold'
                              ? newCollection.filter((p) => p.category !== 'Watches')
                              : newCollection;
                        if (nextList[0] && !nextList.some((p) => p.id === selectedPieceId)) {
                          setSelectedPieceId(nextList[0].id);
                        }
                      }}
                      className={`px-3.5 py-1.5 rounded-full text-[11px] font-medium tracking-[0.08em] uppercase transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#14121B] text-[#F8F6FC]'
                          : 'text-[#5B566B] hover:text-[#14121B]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-3xl liquid-glass-surface overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              {/* Left Interactive 3D Stage */}
              <div
                ref={showcaseStageRef}
                className="lg:col-span-6 relative h-[380px] sm:h-[440px] lg:h-auto lg:min-h-[520px] bg-[radial-gradient(circle_at_50%_42%,#2A243B_0%,#15121D_62%,#0B0910_100%)] border-b lg:border-b-0 lg:border-r border-[#C7B8EA]/15"
              >
                {atelierMounted ? (
                  <WebGLErrorBoundary>
                    <StudioTurntable3D
                      geometryPreset={activeShowcaseProduct.geometryPreset}
                      activeMetal={activeShowcaseMetal}
                      engravingText=""
                    />
                  </WebGLErrorBoundary>
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <span className="text-[11px] tracking-[0.2em] uppercase text-[#C7B8EA]">
                      Preparing 3D Studio...
                    </span>
                  </div>
                )}

                <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                  <span className="px-3.5 py-1.5 rounded-full hud-surface-dark text-[#F8F6FC] text-[10px] font-medium tracking-[0.16em] uppercase tabular-nums">
                    {activeShowcaseProduct.sku} · {activeShowcaseProduct.category}
                  </span>
                  <span className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full hud-surface-dark text-[#D7D5E2] text-[10px] tracking-[0.14em] uppercase">
                    <RotateCw className="w-3 h-3 text-[#C7B8EA]" aria-hidden="true" />
                    <span>
                      {activeShowcaseProduct.category === 'Watches'
                        ? 'Live Ticking · Drag to Turn'
                        : 'Drag to Turn 3D'}
                    </span>
                  </span>
                </div>

                <div className="pointer-events-none absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3">
                  <div className="px-4 py-2.5 rounded-2xl hud-surface-dark max-w-sm">
                    <p className="text-[10px] tracking-[0.16em] uppercase text-[#C7B8EA]">
                      {activeShowcaseProduct.hallmark}
                    </p>
                    <p className="font-display text-xl text-[#F8F6FC] leading-tight">
                      {activeShowcaseProduct.name}
                    </p>
                  </div>
                  <div className="px-4 py-2.5 rounded-2xl hud-surface-dark text-right shrink-0">
                    <p className="text-[10px] tracking-[0.14em] uppercase text-[#D7D5E2]/80">
                      {activeShowcaseMetal.label}
                    </p>
                    <p className="text-sm font-semibold tabular-nums text-[#F8F6FC]">
                      {formatPrice(
                        calculateUnitPrice(
                          activeShowcaseProduct.basePrice,
                          activeShowcaseMetal,
                        ),
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Interactive Collection Selector & Controls */}
              <div className="lg:col-span-6 p-6 md:p-8 flex flex-col justify-between gap-6">
                <div>
                  <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-[#5B566B] mb-3">
                    Select Piece to Inspect in 3D
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {filteredShowcasePieces.map((piece) => {
                      const isSelected = piece.id === activeShowcaseProduct.id;
                      const pieceVariant =
                        piece.metalVariants.find((m) => m.id === selectedMetalId) ??
                        piece.metalVariants[0];
                      const piecePrice = calculateUnitPrice(piece.basePrice, pieceVariant);

                      return (
                        <button
                          key={piece.id}
                          type="button"
                          onClick={() => setSelectedPieceId(piece.id)}
                          aria-pressed={isSelected}
                          className={`text-left p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between gap-3 ${
                            isSelected
                              ? 'bg-[#14121B] text-[#F8F6FC] border border-[#14121B] shadow-md'
                              : 'glass-subtle-inner text-[#14121B]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div
                              className={`text-[10px] tracking-[0.16em] uppercase tabular-nums ${
                                isSelected ? 'text-[#C7B8EA]' : 'text-[#5B566B]'
                              }`}
                            >
                              {piece.sku} · {piece.category}
                            </div>
                            <div className="text-xs font-medium truncate mt-0.5">
                              {piece.name}
                            </div>
                          </div>
                          <span
                            className={`text-[11px] font-medium tabular-nums shrink-0 ${
                              isSelected ? 'text-[#F8F6FC]' : 'text-[#14121B]/80'
                            }`}
                          >
                            {formatPrice(piecePrice)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Selected Piece Details, Metal Finish Switcher & CTAs */}
                <div className="pt-5 border-t border-[#14121B]/12 space-y-5">
                  <div>
                    <p className="text-xs text-[#5B566B] leading-relaxed">
                      {activeShowcaseProduct.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <span className="block text-[10px] font-medium tracking-[0.18em] uppercase text-[#5B566B] mb-2">
                        Alloy Finish · {activeShowcaseMetal.label}
                      </span>
                      <div className="flex flex-wrap items-center gap-2">
                        {activeShowcaseProduct.metalVariants.map((variant) => {
                          const active = variant.id === activeShowcaseMetal.id;
                          return (
                            <button
                              key={variant.id}
                              type="button"
                              onClick={() => setSelectedMetalId(variant.id)}
                              aria-pressed={active}
                              className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                                active
                                  ? 'bg-[#14121B] text-[#F8F6FC] border border-[#14121B]'
                                  : 'glass-subtle-inner text-[#14121B]'
                              }`}
                            >
                              <span
                                className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                                style={{ backgroundColor: variant.swatchHex }}
                              />
                              <span>{variant.label}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={(e) =>
                        handleQuickAdd(e, activeShowcaseProduct, activeShowcaseMetal.id)
                      }
                      className="metallic-glint flex-1 min-w-[160px] py-3 px-5 rounded-full bg-[#14121B] text-[#F8F6FC] text-xs font-medium tracking-[0.1em] uppercase hover:bg-[#272334] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>
                        Add to Bag ·{' '}
                        {formatPrice(
                          calculateUnitPrice(
                            activeShowcaseProduct.basePrice,
                            activeShowcaseMetal,
                          ),
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onNavigateProduct(activeShowcaseProduct.id)}
                      className="glass-subtle-inner py-3 px-5 rounded-full text-[#14121B] text-xs font-medium tracking-[0.1em] uppercase transition-colors inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Box className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Full Product View</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 4. 3D Scroll Craft Story */}
      <CraftStory />

      {/* 4. Customer Reviews Section */}
      <CustomerReviews />

      {/* 5. Style Guide & Pairings Section */}
      <StyleGuide onNavigateProduct={onNavigateProduct} />

      {/* 6. FAQ Accordion Section */}
      <FaqAccordion />
    </div>
  );
}
