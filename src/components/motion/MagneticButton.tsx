import React, { useRef, useState } from 'react';

interface MagneticButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  cursorLabel?: string;
}

export function MagneticButton({
  children,
  className = '',
  cursorLabel = 'EXPLORE',
  ...props
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    setOffset({ x: dx * 0.16, y: dy * 0.2 });
  };

  const handleLeave = () => {
    setOffset({ x: 0, y: 0 });
  };

  return (
    <button
      ref={btnRef}
      data-cursor-label={cursorLabel}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      style={{
        transform: `translate3d(${offset.x.toFixed(2)}px, ${offset.y.toFixed(2)}px, 0)`,
      }}
      className={`transition-transform duration-200 ease-out cursor-pointer ${className}`}
      {...props}
    >
      <span
        className="inline-flex items-center justify-center gap-2 transition-transform duration-200 ease-out"
        style={{
          transform: `translate3d(${(offset.x * 0.3).toFixed(2)}px, ${(offset.y * 0.3).toFixed(2)}px, 0)`,
        }}
      >
        {children}
      </span>
    </button>
  );
}
