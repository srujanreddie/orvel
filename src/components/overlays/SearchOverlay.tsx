import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Search, X } from 'lucide-react';
import { useStoreData } from '../../context/StoreDataContext';
import type { Product } from '../../types/store';
import { filterProducts } from '../../utils/storeLogic';
import { ProductFallbackArt } from '../common/ProductFallbackArt';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProduct: (product: Product) => void;
}

export function SearchOverlay({
  isOpen,
  onClose,
  onSelectProduct,
}: SearchOverlayProps) {
  const { products, formatPrice } = useStoreData();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen, onClose]);

  const matches = useMemo(
    () => filterProducts(products, 'All', query),
    [products, query],
  );

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="search-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[88] bg-[#14121B]/48 backdrop-blur-[6px] flex items-start justify-center pt-20 px-4"
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Jewelry"
            data-testid="search-overlay-modal"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl liquid-glass-modal text-[#14121B] overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-[#14121B]/12 flex items-center gap-3">
              <Search className="w-4 h-4 text-[#5B566B]" aria-hidden="true" />
              <label htmlFor="cmdk-search-input" className="sr-only">
                Search jewelry
              </label>
              <input
                ref={inputRef}
                id="cmdk-search-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search watches, 18k gold, necklaces, rings, or silver..."
                className="flex-1 bg-transparent text-sm text-[#14121B] placeholder:text-[#5B566B]/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close search"
                className="w-8 h-8 rounded-full hover:bg-[#ECE6F5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto p-4">
              {matches.length === 0 ? (
                <div className="py-12 text-center text-sm text-[#5B566B]">
                  Nothing found for &ldquo;{query}&rdquo;.
                </div>
              ) : (
                <ul className="divide-y divide-[#14121B]/8">
                  {matches.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          onSelectProduct(item);
                          onClose();
                        }}
                        className="w-full px-4 py-3 rounded-xl hover:bg-white/45 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          {item.images[0] ? (
                            <img
                              src={item.images[0]}
                              alt={item.name}
                              referrerPolicy="no-referrer"
                              className="w-12 h-12 rounded-lg object-cover bg-[#15121D] shrink-0"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0">
                              <ProductFallbackArt product={item} compact />
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-display text-xl text-[#14121B] truncate">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#5B566B] truncate">
                              {item.category} · {item.hallmark} · {item.sku}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="text-sm font-medium tabular-nums">
                            {formatPrice(item.basePrice)}
                          </span>
                          <ArrowRight className="w-4 h-4 text-[#5B566B]" aria-hidden="true" />
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
