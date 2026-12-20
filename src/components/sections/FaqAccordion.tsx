import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../../data/storeContent';

export function FaqAccordion() {
  const [openIds, setOpenIds] = useState<string[]>(['faq-01']);
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = ['All', 'Metals & Quality', 'Sizing & Fit', 'Orders & Shipping', 'Care'];

  const filteredFaqs =
    activeCategory === 'All'
      ? FAQ_ITEMS
      : FAQ_ITEMS.filter((f) => f.category === activeCategory);

  const toggleItem = (id: string) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
    );
  };

  return (
    <section
      id="faq"
      data-testid="faq-accordion-section"
      className="py-16 md:py-24 px-6 md:px-10 bg-[#ECE6F5]/38 text-[#14121B] border-t border-[#14121B]/10"
    >
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#5B566B] mb-2">
            Common Inquiries
          </p>
          <h2 className="font-display text-4xl md:text-5xl font-normal tracking-[-0.015em] leading-[1.06] text-balance">
            Frequently Asked Questions
          </h2>
          <p className="mt-3 text-sm text-[#5B566B] leading-relaxed max-w-lg mx-auto">
            Everything you need to know about our solid metals, custom 3D engraving, sizing, and delivery.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 mb-10">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`relative px-4 py-1.5 rounded-full text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer ${
                  isActive
                    ? 'text-[#F8F6FC]'
                    : 'glass-subtle text-[#5B566B] hover:text-[#14121B]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="activeFaqCategoryPill"
                    transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                    className="absolute inset-0 rounded-full bg-[#14121B] z-0"
                  />
                )}
                <span className="relative z-10">{cat}</span>
              </button>
            );
          })}
        </div>

        {/* Accordion List with Smooth Height Transition */}
        <div className="space-y-3.5">
          {filteredFaqs.map((faq) => {
            const isOpen = openIds.includes(faq.id);
            return (
              <div
                key={faq.id}
                className="rounded-2xl liquid-glass-surface overflow-hidden transition-colors"
              >
                <button
                  type="button"
                  onClick={() => toggleItem(faq.id)}
                  aria-expanded={isOpen}
                  className="w-full p-5 md:p-6 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-white/45 transition-colors"
                >
                  <span className="font-display text-lg md:text-xl font-normal text-[#14121B] leading-snug">
                    {faq.question}
                  </span>
                  <span
                    className={`w-7 h-7 rounded-full border border-[#14121B]/15 flex items-center justify-center shrink-0 text-[#14121B] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isOpen ? 'rotate-180 bg-[#14121B] text-[#F8F6FC]' : ''
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" aria-hidden="true" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="faq-body"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 pb-6 md:px-6 md:pb-6 text-sm text-[#5B566B] leading-[1.65] border-t border-[#14121B]/8 pt-4">
                        <p>{faq.answer}</p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
