import { ArrowRight, Sparkles } from 'lucide-react';
import { STYLE_TIPS } from '../../data/storeContent';

interface StyleGuideProps {
  onNavigateProduct: (productId: string) => void;
}

export function StyleGuide({ onNavigateProduct }: StyleGuideProps) {
  return (
    <section
      id="style-guide"
      data-testid="style-guide-section"
      className="py-16 md:py-24 px-6 md:px-10 bg-[#F8F6FC]/30 text-[#14121B]"
    >
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-12">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
            Inspiration & Pairings
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
            How to Wear & Style
          </h2>
          <p className="mt-3 text-sm text-[#5B566B] leading-relaxed">
            Simple ideas to layer chains, stack rings, and wear solid precious metals with your daily wardrobe.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {STYLE_TIPS.map((tip) => (
            <article
              key={tip.id}
              className="rounded-2xl liquid-glass-surface liquid-glass-interactive overflow-hidden flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#ECE6F5]">
                  <img
                    src={tip.image}
                    alt={tip.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                  />
                  <span className="absolute top-3 left-3 px-3 py-1 rounded-full hud-surface-dark text-[#F8F6FC] text-[10px] tracking-[0.14em] uppercase font-medium">
                    Tip {tip.number}
                  </span>
                </div>

                <div className="p-6">
                  <p className="text-[11px] tracking-[0.14em] uppercase text-[#5B566B] mb-1">
                    {tip.tagline}
                  </p>
                  <h3 className="font-display text-2xl font-normal text-[#14121B] leading-snug mb-2">
                    {tip.title}
                  </h3>
                  <p className="text-xs text-[#5B566B] leading-relaxed mb-4">
                    {tip.tip}
                  </p>
                  <div className="p-3 rounded-xl liquid-glass-inner text-[11px] text-[#14121B]">
                    <span className="font-medium">Recommended Pairing: </span>
                    <span className="text-[#5B566B]">{tip.pairing}</span>
                  </div>
                </div>
              </div>

              <div className="p-6 pt-0">
                <button
                  type="button"
                  onClick={() => onNavigateProduct(tip.productId)}
                  className="glass-subtle-inner w-full py-2.5 px-4 rounded-full hover:bg-[#14121B] hover:text-[#F8F6FC] text-xs font-medium tracking-[0.08em] uppercase transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>View Featured Piece</span>
                  <ArrowRight className="w-3.5 h-3.5 ml-1" aria-hidden="true" />
                </button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
