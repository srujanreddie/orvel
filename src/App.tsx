import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { CartProvider, useCart } from './context/CartContext';
import { StoreDataProvider, useStoreData } from './context/StoreDataContext';
import type { PageRoute, RouteState } from './types/navigation';
import type { Product } from './types/store';
import { buildHash, parseHash } from './utils/navigation';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { HomePage } from './components/pages/HomePage';
import { ShopPage } from './components/pages/ShopPage';
import { ProductDetailPage } from './components/pages/ProductDetailPage';
import { AboutPage } from './components/pages/AboutPage';
import { ContactPage } from './components/pages/ContactPage';
import { QuickViewStudio } from './components/overlays/QuickViewStudio';
import { CartDrawer } from './components/overlays/CartDrawer';
import { SearchOverlay } from './components/overlays/SearchOverlay';

gsap.registerPlugin(ScrollTrigger);

function StorefrontShell() {
  const { setActiveCategory } = useStoreData();
  const { isOpen: isCartOpen } = useCart();

  const scrollVelocityRef = useRef<number>(0);

  const [routeState, setRouteState] = useState<RouteState>(() => {
    if (typeof window === 'undefined') return { page: 'home' };
    return parseHash(window.location.hash);
  });

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);

  // Sync route on hashchange (browser Back/Forward buttons and hash links)
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash(window.location.hash);
      setRouteState(parsed);
      if (parsed.category) {
        setActiveCategory(parsed.category);
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    };

    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, [setActiveCategory]);

  const navigate = useCallback(
    (page: PageRoute, params?: { productId?: string; category?: string }) => {
      const nextRoute: RouteState = {
        page,
        productId: params?.productId,
        category: params?.category,
      };
      setRouteState(nextRoute);
      if (params?.category) {
        setActiveCategory(params.category);
      }
      const newHash = buildHash(nextRoute);
      if (window.location.hash !== newHash) {
        window.location.hash = newHash;
      }
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    },
    [setActiveCategory],
  );

  // Passive scroll velocity tracker (zero main-thread scroll hijacking)
  useEffect(() => {
    let lastY = window.scrollY;
    let lastT = performance.now();
    let decayTimer = 0;

    const onScroll = () => {
      const now = performance.now();
      const y = window.scrollY;
      const dt = Math.max(8, now - lastT);
      scrollVelocityRef.current = ((y - lastY) / dt) * 16;
      lastY = y;
      lastT = now;

      window.clearTimeout(decayTimer);
      decayTimer = window.setTimeout(() => {
        scrollVelocityRef.current = 0;
      }, 120);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(decayTimer);
    };
  }, []);

  // Global Cmd+K / Ctrl+K Search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      {/* Fixed ambient champagne-gold, crystal-lavender & deep-slate light field for optical glass refraction */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#F3EFF9]"
      >
        <div
          className="absolute -top-[12%] -left-[10%] w-[60vw] h-[60vw] max-w-[820px] max-h-[820px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(226, 188, 114, 0.42) 0%, rgba(226, 188, 114, 0.16) 44%, transparent 72%)',
          }}
        />
        <div
          className="absolute top-[14%] -right-[10%] w-[64vw] h-[64vw] max-w-[860px] max-h-[860px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(176, 152, 232, 0.46) 0%, rgba(199, 184, 234, 0.18) 46%, transparent 74%)',
          }}
        />
        <div
          className="absolute top-[46%] left-[8%] w-[56vw] h-[56vw] max-w-[740px] max-h-[740px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(88, 76, 128, 0.24) 0%, rgba(199, 184, 234, 0.12) 48%, transparent 74%)',
          }}
        />
        <div
          className="absolute -bottom-[14%] right-[6%] w-[58vw] h-[58vw] max-w-[760px] max-h-[760px] rounded-full"
          style={{
            background:
              'radial-gradient(circle, rgba(218, 178, 108, 0.36) 0%, rgba(199, 184, 234, 0.14) 48%, transparent 72%)',
          }}
        />
      </div>

      <div
        className="relative z-10 min-h-screen bg-transparent text-[#14121B] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] origin-center flex flex-col justify-between"
        style={{
          transform: isCartOpen ? 'scale(0.975)' : undefined,
          borderRadius: isCartOpen ? '20px' : '0px',
          overflow: isCartOpen ? 'hidden' : undefined,
        }}
      >
        <Navbar
          activePage={routeState.page}
          onNavigate={(p) => navigate(p)}
          onOpenSearch={() => setSearchOpen(true)}
        />

        <main className="flex-1 overflow-x-hidden">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={routeState.page + (routeState.productId ? `-${routeState.productId}` : '')}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            >
              {routeState.page === 'home' && (
                <HomePage
                  scrollVelocityRef={scrollVelocityRef}
                  paused={Boolean(quickViewProduct) || isCartOpen || searchOpen}
                  onNavigateShop={(cat) => navigate('shop', { category: cat })}
                  onNavigateProduct={(id) => navigate('product', { productId: id })}
                  onOpenQuickView={(product) => setQuickViewProduct(product)}
                />
              )}

              {routeState.page === 'shop' && (
                <ShopPage
                  onNavigateProduct={(id) => navigate('product', { productId: id })}
                  onOpenQuickView={(product) => setQuickViewProduct(product)}
                />
              )}

              {routeState.page === 'product' && (
                <ProductDetailPage
                  productId={routeState.productId}
                  onNavigateShop={(cat) => navigate('shop', { category: cat })}
                  onNavigateProduct={(id) => navigate('product', { productId: id })}
                />
              )}

              {routeState.page === 'about' && (
                <AboutPage onNavigateShop={() => navigate('shop')} />
              )}

              {routeState.page === 'contact' && <ContactPage />}
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer
          onNavigate={(p) => navigate(p)}
          onOpenSearch={() => setSearchOpen(true)}
        />
      </div>

      <QuickViewStudio
        product={quickViewProduct}
        onClose={() => setQuickViewProduct(null)}
      />

      <CartDrawer />

      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(p) => {
          navigate('product', { productId: p.id });
          setSearchOpen(false);
        }}
      />
    </>
  );
}

export default function App() {
  return (
    <StoreDataProvider>
      <CartProvider>
        <StorefrontShell />
      </CartProvider>
    </StoreDataProvider>
  );
}
