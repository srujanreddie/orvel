import { Star, ShieldCheck } from 'lucide-react';
import { CUSTOMER_REVIEWS } from '../../data/storeContent';

export function CustomerReviews() {
  return (
    <section
      id="reviews"
      data-testid="customer-reviews-section"
      className="py-16 md:py-24 px-6 md:px-10 bg-[#ECE6F5]/36 text-[#14121B] border-t border-[#14121B]/10"
    >
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#14121B]/12">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
              Client Feedback
            </p>
            <h2 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
              What Customers Say
            </h2>
          </div>
          <div className="flex items-center gap-2 text-xs text-[#5B566B]">
            <span className="flex items-center gap-1 text-[#14121B] font-medium">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" aria-hidden="true" />
              <span>4.9 / 5.0</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Based on 140+ verified client orders</span>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {CUSTOMER_REVIEWS.map((review) => (
            <article
              key={review.id}
              className="p-6 rounded-2xl liquid-glass-surface liquid-glass-interactive flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 mb-3 text-amber-400">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-amber-400" aria-hidden="true" />
                  ))}
                </div>

                <h3 className="font-display text-lg font-medium text-[#14121B] leading-snug mb-2">
                  &ldquo;{review.headline}&rdquo;
                </h3>

                <p className="text-xs text-[#5B566B] leading-relaxed mb-4">
                  {review.body}
                </p>
              </div>

              <div className="pt-4 border-t border-[#14121B]/8">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-xs font-semibold text-[#14121B]">
                    {review.name}
                  </span>
                  <span className="text-[11px] text-[#5B566B]">
                    {review.location}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-[#5B566B]">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span className="truncate">{review.productName}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
