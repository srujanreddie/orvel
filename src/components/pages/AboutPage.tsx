import { ArrowRight, CheckCircle2, Shield, Sparkles } from 'lucide-react';

interface AboutPageProps {
  onNavigateShop: () => void;
}

export function AboutPage({ onNavigateShop }: AboutPageProps) {
  return (
    <div className="pt-24 pb-24 px-6 md:px-10 max-w-5xl mx-auto">
      {/* Editorial Header */}
      <div className="text-center max-w-3xl mx-auto pb-16 border-b border-[#14121B]/12">
        <p className="text-[11px] font-medium tracking-[0.24em] uppercase text-[#5B566B] mb-3">
          Our Atelier & Philosophy
        </p>
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-light tracking-[-0.02em] leading-[1.02] text-balance">
          Solid precious metals. Built to last lifetimes.
        </h1>
        <p className="mt-5 text-sm md:text-base text-[#5B566B] leading-relaxed max-w-2xl mx-auto">
          Founded between the diamond cutting traditions of Antwerp and the metal casting heritage of Mumbai, ORVEL creates contemporary jewelry with real weight and zero cheap plating.
        </p>
      </div>

      {/* Main Philosophy Section */}
      <section className="py-16 grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
        <div className="md:col-span-6 space-y-4">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#5B566B]">
            01. The Problem With Plated Jewelry
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-normal leading-tight">
            Why we refuse electroplating.
          </h2>
          <p className="text-sm text-[#5B566B] leading-relaxed">
            Most modern fashion jewelry uses brass or cheap pot metal coated in a micro-thin layer of gold or silver that rubs off within months. When the plating wears away, the jewelry tarnishes, discolors skin, and ends up in landfills.
          </p>
          <p className="text-sm text-[#5B566B] leading-relaxed">
            At ORVEL, every single piece is cast in solid, certified precious metal all the way through. When you hold our carabiner chain or signet ring, you feel the authentic heft of pure alloy that can be polished and worn forever.
          </p>
        </div>

        <div className="md:col-span-6 p-8 rounded-3xl liquid-glass-surface space-y-5">
          <h3 className="font-display text-2xl text-[#14121B]">Our Core Commitments</h3>
          <ul className="space-y-3.5 text-xs text-[#14121B]">
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>100% Solid Precious Metal:</strong> Only solid 925 sterling silver, 18k white gold, and 950 platinum. Never plated.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Official Hallmarks:</strong> Every piece is stamped with its certified purity mark and our registered studio hallmark.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Threaded Gate Clasps:</strong> Machine-milled screw locks designed to never pop open accidentally during daily movement.</span>
            </li>
            <li className="flex items-start gap-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              <span><strong>Recycled Precious Metals:</strong> Cast from sustainably refined precious alloys to minimize environmental impact.</span>
            </li>
          </ul>
        </div>
      </section>

      {/* The 3 Precious Metals Cards */}
      <section className="py-16 border-t border-[#14121B]/12">
        <div className="text-center max-w-xl mx-auto mb-12">
          <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-[#5B566B] mb-2">
            02. Our Materials
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-normal leading-tight">
            The Three Precious Alloys
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-2xl liquid-glass-surface liquid-glass-interactive space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#D7D5E2] border border-black/10 flex items-center justify-center font-display text-lg">
              925
            </div>
            <h3 className="font-display text-2xl text-[#14121B]">Sterling Silver</h3>
            <p className="text-xs text-[#5B566B] leading-relaxed">
              Composed of 92.5% pure silver with hand-finished satin and bright bevels. Develops a soft, clean patina that shines brighter with regular daily wear.
            </p>
          </div>

          <div className="p-6 rounded-2xl liquid-glass-surface liquid-glass-interactive space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#EAE7F2] border border-black/10 flex items-center justify-center font-display text-lg">
              18k
            </div>
            <h3 className="font-display text-2xl text-[#14121B]">White Gold</h3>
            <p className="text-xs text-[#5B566B] leading-relaxed">
              75% pure yellow gold alloyed with nickel-free white precious metals. Offers rich density, scratch resistance, and an unmistakably warm silvery glow.
            </p>
          </div>

          <div className="p-6 rounded-2xl liquid-glass-surface liquid-glass-interactive space-y-3">
            <div className="w-10 h-10 rounded-full bg-[#C8C5D4] border border-black/10 flex items-center justify-center font-display text-lg">
              950
            </div>
            <h3 className="font-display text-2xl text-[#14121B]">Platinum</h3>
            <p className="text-xs text-[#5B566B] leading-relaxed">
              95% pure noble platinum. Naturally white, hypoallergenic, and exceptionally heavy in the hand. The most durable precious metal known to jewelry craft.
            </p>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <div className="mt-12 p-8 md:p-12 rounded-3xl liquid-glass-dark text-[#F8F6FC] text-center space-y-6">
        <Shield className="w-8 h-8 text-[#C7B8EA] mx-auto" />
        <h2 className="font-display text-3xl md:text-4xl font-light max-w-lg mx-auto">
          Experience the weight of solid fine jewelry.
        </h2>
        <p className="text-xs md:text-sm text-[#D7D5E2]/80 max-w-md mx-auto">
          Every piece ships in custom velvet packaging with an official hallmark certificate and polishing cloth.
        </p>
        <button
          type="button"
          onClick={onNavigateShop}
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-[#F8F6FC] text-[#14121B] text-xs font-medium tracking-[0.14em] uppercase hover:bg-[#ECE6F5] transition-colors cursor-pointer"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Shop the Collection</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
