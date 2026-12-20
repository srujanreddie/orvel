import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

interface PreloaderCurtainProps {
  brandName: string;
  onComplete: () => void;
}

export function PreloaderCurtain({ brandName, onComplete }: PreloaderCurtainProps) {
  const [visible, setVisible] = useState(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    if (params.get('autostart') === '1') return false;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
    return true;
  });

  useEffect(() => {
    if (!visible) {
      onComplete();
      return;
    }
    const timer = window.setTimeout(() => {
      setVisible(false);
      onComplete();
    }, 1350);
    return () => window.clearTimeout(timer);
  }, [visible, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="preloader-curtain"
          data-testid="preloader-curtain"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] } }}
          className="fixed inset-0 z-[100] pointer-events-auto flex items-center justify-center overflow-hidden"
        >
          {/* Dual vertical silk panels splitting apart on exit */}
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: '-100%', transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] } }}
            className="absolute top-0 left-0 right-0 h-1/2 bg-[#14121B]"
          />
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: '100%', transition: { duration: 0.72, ease: [0.76, 0, 0.24, 1] } }}
            className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#14121B]"
          />

          {/* Center viewfinder brackets & sparkle lock */}
          <div className="relative z-10 w-64 h-40 flex flex-col items-center justify-center">
            <motion.span
              initial={{ x: -36, y: -24, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 left-0 w-4 h-4 border-t border-l border-[#C7B8EA]"
            />
            <motion.span
              initial={{ x: 36, y: -24, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute top-0 right-0 w-4 h-4 border-t border-r border-[#C7B8EA]"
            />
            <motion.span
              initial={{ x: -36, y: 24, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-[#C7B8EA]"
            />
            <motion.span
              initial={{ x: 36, y: 24, opacity: 0 }}
              animate={{ x: 0, y: 0, opacity: 1 }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-[#C7B8EA]"
            />

            <motion.svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-[#C7B8EA] mb-3"
              initial={{ scale: 0.4, rotate: -45, opacity: 0 }}
              animate={{ scale: 1, rotate: 0, opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            >
              <path
                fill="currentColor"
                d="M12 1L14.3 9.7L23 12L14.3 14.3L12 23L9.7 14.3L1 12L9.7 9.7L12 1Z"
              />
            </motion.svg>

            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.5em' }}
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              transition={{ duration: 0.65, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-2xl text-[#F8F6FC] uppercase pl-1"
            >
              {brandName}
            </motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
