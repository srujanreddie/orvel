import { useEffect, useRef, useState } from 'react';

export function MagneticCursor() {
  const ringRef = useRef<HTMLDivElement | null>(null);
  const dotRef = useRef<HTMLDivElement | null>(null);
  const [label, setLabel] = useState<string>('');
  const [isLocked, setIsLocked] = useState(false);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (coarse || reduced) return;

    setEnabled(true);

    let mouseX = -100;
    let mouseY = -100;
    let curX = -100;
    let curY = -100;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${mouseX - 3}px, ${mouseY - 3}px, 0)`;
      }
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        '[data-cursor-label], button, a',
      );
      if (target) {
        const custom = target.getAttribute('data-cursor-label') || '';
        setLabel(custom);
        setIsLocked(true);
      } else {
        setLabel('');
        setIsLocked(false);
      }
    };

    const tick = () => {
      curX += (mouseX - curX) * 0.16;
      curY += (mouseY - curY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0)`;
      }
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(rafId);
    };
  }, []);

  if (!enabled) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 pointer-events-none z-[95] hidden lg:block"
    >
      <div
        ref={dotRef}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full bg-[#C7B8EA] mix-blend-difference"
      />
      <div
        ref={ringRef}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 transition-all duration-200 ease-out"
      >
        <div
          className={`relative flex items-center justify-center transition-all duration-200 ${
            isLocked ? 'w-14 h-14' : 'w-8 h-8 rounded-full border border-[#C7B8EA]/55'
          }`}
        >
          {isLocked && (
            <>
              <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t border-l border-[#C7B8EA]" />
              <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t border-r border-[#C7B8EA]" />
              <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b border-l border-[#C7B8EA]" />
              <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b border-r border-[#C7B8EA]" />
            </>
          )}
          {label && (
            <span className="text-[9px] tracking-[0.2em] font-medium uppercase text-[#F8F6FC] bg-[#14121B]/85 px-1.5 py-0.5 whitespace-nowrap">
              {label}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
