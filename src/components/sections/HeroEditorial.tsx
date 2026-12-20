import { motion } from 'framer-motion';
import { ArrowRight, Box } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import type { Product } from '../../types/store';
import { KineticText } from '../motion/KineticText';
import { MagneticButton } from '../motion/MagneticButton';
import { HeroScene3D } from '../three/HeroScene3D';
import { WebGLErrorBoundary } from '../three/WebGLErrorBoundary';

interface HeroEditorialProps {
  scrollVelocityRef: React.MutableRefObject<number>;
  paused?: boolean;
  onExploreCollection: () => void;
  onOpenStudioPreview: (product: Product) => void;
}

export function HeroEditorial({
  scrollVelocityRef,
  paused = false,
  onExploreCollection,
  onOpenStudioPreview,
}: HeroEditorialProps) {
  const { brand, products, heroLighting, setHeroLighting, currency, setCurrency } =
    useStoreData();

  const isObsidian = heroLighting === 'obsidian';

  return (
    <section
      id="top"
      data-testid="hero-section"
      data-lighting={heroLighting}
      className={`relative min-h-[92vh] w-full overflow-hidden transition-colors duration-700 ${
        isObsidian ? 'bg-[#14121B] text-[#F8F6FC]' : 'bg-[#F8F6FC] text-[#14121B]'
      }`}
    >
      {/* Interactive 3D WebGL Sculpture & Silk Shader Stage */}
      <div className="absolute inset-0 z-0">
        <WebGLErrorBoundary>
          <HeroScene3D
            lightingMode={heroLighting}
            scrollVelocityRef={scrollVelocityRef}
            paused={paused}
          />
        </WebGLErrorBoundary>
      </div>

      {/* Directional contrast scrim for crisp copy legibility */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[1] transition-opacity duration-700 ${
          isObsidian
            ? 'bg-gradient-to-b from-[#14121B]/80 via-[#14121B]/60 to-[#14121B]/85 md:bg-gradient-to-r md:from-[#14121B]/65 md:via-[#14121B]/35 md:to-transparent'
            : 'bg-gradient-to-b from-[#F8F6FC]/85 via-[#F8F6FC]/70 to-[#F8F6FC]/85 md:bg-gradient-to-r md:from-[#F8F6FC]/75 md:via-[#F8F6FC]/40 md:to-transparent'
        }`}
      />

      {/* Editorial Storefront Foreground */}
      <div className="relative z-10 max-w-7xl mx-auto min-h-[92vh] px-6 md:px-10 pt-24 pb-10 md:pb-14 flex flex-col justify-between pointer-events-none">
        <div className="my-auto max-w-xl pointer-events-auto">
          <p
            className={`text-[11px] font-medium tracking-[0.24em] uppercase mb-4 ${
              isObsidian ? 'text-[#C7B8EA]' : 'text-[#5B566B]'
            }`}
          >
            {brand.eyebrowBadge}
          </p>

          <h1 className="font-display text-[clamp(3rem,6.5vw,5.6rem)] font-light leading-[0.98] tracking-[-0.025em] text-balance">
            <span className="block">
              <KineticText text={brand.heroHeadlineUpright} delay={0.04} />
            </span>
            <span className="block mt-1">
              <KineticText text={brand.heroHeadlineItalic} delay={0.18} italic />
            </span>
          </h1>

          <p
            className={`mt-5 max-w-[48ch] text-sm md:text-base leading-[1.65] ${
              isObsidian ? 'text-[#E6E3F0]' : 'text-[#14121B]/85'
            }`}
          >
            {brand.heroSubline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <MagneticButton
              type="button"
              onClick={onExploreCollection}
              className={`metallic-glint px-7 py-3.5 rounded-full text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap ${
                isObsidian
                  ? 'bg-[#F8F6FC] text-[#14121B] hover:bg-[#ECE6F5]'
                  : 'bg-[#14121B] text-[#F8F6FC] hover:bg-[#272334]'
              }`}
            >
              <span>Shop Now</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </MagneticButton>

            {products.length > 0 && (
              <MagneticButton
                type="button"
                onClick={() =>
                  onOpenStudioPreview(
                    products.find((p) => p.id === 'orv-skeleton-watch') ?? products[0],
                  )
                }
                className={`px-6 py-3.5 rounded-full text-xs font-medium tracking-[0.14em] uppercase whitespace-nowrap transition-all ${
                  isObsidian
                    ? 'hud-surface-dark text-[#F8F6FC] hover:brightness-110'
                    : 'hud-surface-light text-[#14121B] hover:brightness-105'
                }`}
              >
                <Box className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View in 3D</span>
              </MagneticButton>
            )}
          </div>
        </div>

        {/* Clean Bottom Stage Controls */}
        <div className="pt-6 flex items-center justify-between gap-3 pointer-events-auto">
          <span
            className={`hidden md:inline-flex px-4 py-2 rounded-full text-[11px] tracking-[0.18em] uppercase whitespace-nowrap ${
              isObsidian
                ? 'hud-surface-dark text-[#D7D5E2]'
                : 'hud-surface-light text-[#5B566B]'
            }`}
          >
            Drag to Turn 3D Model
          </span>

          <div
            className={`inline-flex flex-nowrap items-center gap-1 sm:gap-2 p-1.5 rounded-full ${
              isObsidian ? 'hud-surface-dark' : 'hud-surface-light'
            }`}
          >
            <button
              type="button"
              onClick={() => setHeroLighting('obsidian')}
              aria-pressed={isObsidian}
              className={`relative px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-medium tracking-[0.06em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                isObsidian
                  ? 'text-[#14121B]'
                  : 'text-[#5B566B] hover:text-[#14121B]'
              }`}
            >
              {isObsidian && (
                <motion.span
                  layoutId="activeLightingPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#F8F6FC] z-0"
                />
              )}
              <span className="relative z-10">Dark</span>
            </button>
            <button
              type="button"
              onClick={() => setHeroLighting('pearl')}
              aria-pressed={!isObsidian}
              className={`relative px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-medium tracking-[0.06em] uppercase whitespace-nowrap transition-colors cursor-pointer ${
                !isObsidian
                  ? 'text-[#F8F6FC]'
                  : 'text-[#D7D5E2] hover:text-white'
              }`}
            >
              {!isObsidian && (
                <motion.span
                  layoutId="activeLightingPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-[#14121B] z-0"
                />
              )}
              <span className="relative z-10">Light</span>
            </button>

            <span
              aria-hidden="true"
              className={`inline-block w-px h-3.5 mx-0.5 ${
                isObsidian ? 'bg-[#D7D5E2]/20' : 'bg-[#14121B]/15'
              }`}
            />

            <button
              type="button"
              onClick={() => setCurrency('INR')}
              aria-pressed={currency === 'INR'}
              className={`relative px-2.5 sm:px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                currency === 'INR'
                  ? isObsidian
                    ? 'text-[#14121B]'
                    : 'text-[#F8F6FC]'
                  : isObsidian
                    ? 'text-[#D7D5E2] hover:text-white'
                    : 'text-[#5B566B] hover:text-[#14121B]'
              }`}
            >
              {currency === 'INR' && (
                <motion.span
                  layoutId="activeCurrencyPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-full z-0 ${
                    isObsidian ? 'bg-[#C7B8EA]' : 'bg-[#14121B]'
                  }`}
                />
              )}
              <span className="relative z-10">INR ₹</span>
            </button>
            <button
              type="button"
              onClick={() => setCurrency('USD')}
              aria-pressed={currency === 'USD'}
              className={`relative px-2.5 sm:px-3 py-1.5 rounded-full text-[10px] sm:text-[11px] font-medium tabular-nums whitespace-nowrap transition-colors cursor-pointer ${
                currency === 'USD'
                  ? isObsidian
                    ? 'text-[#14121B]'
                    : 'text-[#F8F6FC]'
                  : isObsidian
                    ? 'text-[#D7D5E2] hover:text-white'
                    : 'text-[#5B566B] hover:text-[#14121B]'
              }`}
            >
              {currency === 'USD' && (
                <motion.span
                  layoutId="activeCurrencyPill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className={`absolute inset-0 rounded-full z-0 ${
                    isObsidian ? 'bg-[#C7B8EA]' : 'bg-[#14121B]'
                  }`}
                />
              )}
              <span className="relative z-10">USD $</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
