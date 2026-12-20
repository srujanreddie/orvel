import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { useStoreData } from '../../context/StoreDataContext';
import type { PageRoute } from '../../types/navigation';

interface NavbarProps {
  activePage: PageRoute;
  onNavigate: (page: PageRoute) => void;
  onOpenSearch: () => void;
}

const NAV_PAGES: { label: string; page: PageRoute }[] = [
  { label: 'Home', page: 'home' },
  { label: 'Shop', page: 'shop' },
  { label: 'About', page: 'about' },
  { label: 'Contact', page: 'contact' },
];

export function Navbar({ activePage, onNavigate, onOpenSearch }: NavbarProps) {
  const { brand, heroLighting } = useStoreData();
  const { itemCount, setIsOpen } = useCart();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Obsidian contrast is active only when on Home page hero at top
  const overObsidianHero = activePage === 'home' && !scrolled && heroLighting === 'obsidian';

  return (
    <header className="fixed top-0 left-0 right-0 z-50">
      <div
        className={`transition-colors duration-300 ${
          scrolled
            ? 'liquid-glass-nav-light-scrolled text-[#14121B]'
            : overObsidianHero
              ? 'liquid-glass-nav-dark text-[#F8F6FC]'
              : 'liquid-glass-nav-light text-[#14121B]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-2xl tracking-[0.22em] uppercase whitespace-nowrap shrink-0 text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C7B8EA] transition-transform hover:scale-[1.01] active:scale-[0.99]"
          >
            {brand.name}
          </button>

          {/* Zone 2: Clean single-line store navigation links (4 links) with smooth animated sliding indicator */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium tracking-[0.04em]"
          >
            {NAV_PAGES.map((item) => {
              const isActive =
                activePage === item.page ||
                (activePage === 'product' && item.page === 'shop');
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => onNavigate(item.page)}
                  className={`relative py-1.5 whitespace-nowrap shrink-0 transition-opacity cursor-pointer ${
                    isActive
                      ? 'font-semibold text-current opacity-100'
                      : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <span className="relative z-10">{item.label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="activeNavTabPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className={`absolute bottom-0 left-0 right-0 h-[2px] rounded-full ${
                        overObsidianHero ? 'bg-[#F8F6FC]' : 'bg-[#14121B]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Search trigger + Primary Bag action */}
          <div className="flex items-center gap-3 shrink-0">
            <motion.button
              type="button"
              whileHover={{ scale: 1.08 }}
              whileTap={{ scale: 0.94 }}
              onClick={onOpenSearch}
              aria-label="Search jewelry"
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                overObsidianHero
                  ? 'bg-white/10 border border-white/20 hover:bg-white/20'
                  : 'glass-subtle-inner hover:scale-105'
              }`}
            >
              <Search className="w-4 h-4" aria-hidden="true" />
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => setIsOpen(true)}
              aria-label={`Open bag with ${itemCount} items`}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-[0.08em] uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer shadow-sm ${
                overObsidianHero
                  ? 'bg-[#F8F6FC] text-[#14121B] hover:bg-[#ECE6F5]'
                  : 'bg-[#14121B] text-[#F8F6FC] hover:bg-[#272334]'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="tabular-nums">Bag ({itemCount})</span>
            </motion.button>
          </div>
        </div>
      </div>
    </header>
  );
}
