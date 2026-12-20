import React, { useEffect, useRef } from 'react';

interface TiltGlintCardProps {
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
}

export function TiltGlintCard({
  children,
  className = '',
  cursorLabel = 'INSPECT 3D',
}: TiltGlintCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const sheenRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const handleMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const clientX = e.clientX;
    const clientY = e.clientY;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      const target = cardRef.current;
      if (!target) return;
      const rect = target.getBoundingClientRect();
      const px = (clientX - rect.left) / Math.max(1, rect.width);
      const py = (clientY - rect.top) / Math.max(1, rect.height);
      const rotY = (px - 0.5) * 10;
      const rotX = (0.5 - py) * 10;
      target.style.transform = `perspective(900px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg)`;
      if (sheenRef.current) {
        sheenRef.current.style.opacity = '1';
        sheenRef.current.style.background = `radial-gradient(340px circle at ${(px * 100).toFixed(1)}% ${(py * 100).toFixed(1)}%, rgba(255,255,255,0.32), transparent 65%)`;
      }
    });
  };

  const handleLeave = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (cardRef.current) {
      cardRef.current.style.transform = 'perspective(900px) rotateX(0deg) rotateY(0deg)';
    }
    if (sheenRef.current) {
      sheenRef.current.style.opacity = '0';
    }
  };

  return (
    <div
      ref={cardRef}
      data-cursor-label={cursorLabel}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{ transform: 'perspective(900px) rotateX(0deg) rotateY(0deg)' }}
      className={`group relative transition-transform duration-300 ease-out ${className}`}
    >
      {/* Viewfinder corner brackets that tighten inward on hover */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 left-2.5 w-3 h-3 border-t border-l border-[#14121B]/30 transition-all duration-300 group-hover:translate-x-1 group-hover:translate-y-1 group-hover:border-[#14121B]/75 z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-2.5 right-2.5 w-3 h-3 border-t border-r border-[#14121B]/30 transition-all duration-300 group-hover:-translate-x-1 group-hover:translate-y-1 group-hover:border-[#14121B]/75 z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 left-2.5 w-3 h-3 border-b border-l border-[#14121B]/30 transition-all duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:border-[#14121B]/75 z-20"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-2.5 right-2.5 w-3 h-3 border-b border-r border-[#14121B]/30 transition-all duration-300 group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:border-[#14121B]/75 z-20"
      />

      {/* Specular cursor-tracking radial sheen */}
      <div
        ref={sheenRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300 rounded-[inherit]"
        style={{ opacity: 0 }}
      />
      {children}
    </div>
  );
}
