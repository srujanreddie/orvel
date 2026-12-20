import type { Product } from '../../types/store';

interface ProductFallbackArtProps {
  product: Pick<Product, 'name' | 'sku' | 'hallmark' | 'geometryPreset' | 'category'>;
  compact?: boolean;
  className?: string;
}

export function ProductFallbackArt({
  product,
  compact = false,
  className = '',
}: ProductFallbackArtProps) {
  const renderIllustration = () => {
    switch (product.geometryPreset) {
      case 'gold-signet':
        return (
          <svg
            viewBox="0 0 240 180"
            className="w-full h-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orvGoldSignetGrad" x1="60" y1="30" x2="180" y2="150" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F5DE9E" />
                <stop offset="50%" stopColor="#D4A64A" />
                <stop offset="100%" stopColor="#8E6722" />
              </linearGradient>
              <linearGradient id="orvBaguetteGrad" x1="104" y1="68" x2="136" y2="96" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="55%" stopColor="#E6ECFF" />
                <stop offset="100%" stopColor="#C7B8EA" />
              </linearGradient>
            </defs>
            <ellipse cx="120" cy="144" rx="52" ry="8" fill="#06050A" opacity="0.55" />
            <ellipse cx="120" cy="108" rx="46" ry="34" stroke="url(#orvGoldSignetGrad)" strokeWidth="14" />
            <ellipse cx="120" cy="108" rx="39" ry="27" stroke="#FFF6DB" strokeWidth="1" opacity="0.6" />
            <polygon
              points="98,64 142,64 152,78 142,96 98,96 88,78"
              fill="url(#orvGoldSignetGrad)"
              stroke="#7A5616"
              strokeWidth="1.2"
            />
            <polygon
              points="102,68 138,68 145,78 138,92 102,92 95,78"
              fill="#EBC878"
              opacity="0.7"
            />
            <rect
              x="105"
              y="74"
              width="30"
              height="12"
              rx="1.5"
              fill="url(#orvBaguetteGrad)"
              stroke="#9E89C2"
              strokeWidth="1"
            />
            <line x1="112" y1="74" x2="112" y2="86" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.8" />
            <line x1="128" y1="74" x2="128" y2="86" stroke="#FFFFFF" strokeWidth="0.9" opacity="0.8" />
          </svg>
        );

      case 'gold-rope-bracelet':
        return (
          <svg
            viewBox="0 0 240 180"
            className="w-full h-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orvGoldRopeGrad" x1="50" y1="45" x2="190" y2="135" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FAEBBE" />
                <stop offset="48%" stopColor="#DFB356" />
                <stop offset="100%" stopColor="#8F6720" />
              </linearGradient>
            </defs>
            <ellipse cx="120" cy="144" rx="64" ry="8" fill="#06050A" opacity="0.58" />
            <ellipse cx="120" cy="94" rx="58" ry="38" stroke="url(#orvGoldRopeGrad)" strokeWidth="11" />
            <ellipse
              cx="120"
              cy="94"
              rx="58"
              ry="38"
              stroke="#FFF8E2"
              strokeWidth="3.5"
              strokeDasharray="6 7"
              strokeLinecap="round"
              opacity="0.9"
            />
            <ellipse
              cx="120"
              cy="94"
              rx="58"
              ry="38"
              stroke="#5A3F10"
              strokeWidth="2"
              strokeDasharray="4 9"
              strokeDashoffset="4"
              opacity="0.6"
            />
            <rect x="108" y="125" width="24" height="12" rx="6" fill="url(#orvGoldRopeGrad)" stroke="#5A3F10" strokeWidth="1.2" />
            <circle cx="104" cy="131" r="4" stroke="#5A3F10" strokeWidth="1.4" fill="#F3D68B" />
            <circle cx="136" cy="131" r="4" stroke="#5A3F10" strokeWidth="1.4" fill="#F3D68B" />
          </svg>
        );

      case 'gold-medallion':
        return (
          <svg
            viewBox="0 0 240 180"
            className="w-full h-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orvGoldCoinGrad" x1="82" y1="68" x2="158" y2="146" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FBEBC0" />
                <stop offset="50%" stopColor="#DFB153" />
                <stop offset="100%" stopColor="#8C631E" />
              </linearGradient>
            </defs>
            <ellipse cx="120" cy="152" rx="34" ry="6" fill="#06050A" opacity="0.58" />
            <path d="M 86 24 L 116 68" stroke="url(#orvGoldCoinGrad)" strokeWidth="2.5" strokeDasharray="3 2" />
            <path d="M 154 24 L 124 68" stroke="url(#orvGoldCoinGrad)" strokeWidth="2.5" strokeDasharray="3 2" />
            <ellipse cx="120" cy="68" rx="5.5" ry="9" stroke="url(#orvGoldCoinGrad)" strokeWidth="3.2" />
            <circle cx="120" cy="110" r="34" fill="url(#orvGoldCoinGrad)" stroke="#5A3F10" strokeWidth="1.2" />
            <circle cx="120" cy="110" r="28" stroke="#FFF6DB" strokeWidth="1.2" opacity="0.78" />
            <path
              d="M120 88 L124.5 105.5 L142 110 L124.5 114.5 L120 132 L115.5 114.5 L98 110 L115.5 105.5 Z"
              fill="#FFF6DA"
              opacity="0.82"
            />
            <polygon points="120,104 125,110 120,116 115,110" fill="#FFFFFF" stroke="#8C631E" strokeWidth="0.9" />
          </svg>
        );

      case 'gold-croissant-ring':
        return (
          <svg
            viewBox="0 0 240 180"
            className="w-full h-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orvCroissantGrad" x1="64" y1="44" x2="176" y2="142" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FAEAAB" />
                <stop offset="45%" stopColor="#DDA946" />
                <stop offset="100%" stopColor="#875E18" />
              </linearGradient>
            </defs>
            <ellipse cx="120" cy="144" rx="48" ry="8" fill="#14121B" opacity="0.09" />
            <path
              d="M 74 96 C 74 58, 166 58, 166 96 C 166 126, 146 138, 120 138 C 94 138, 74 126, 74 96 Z"
              stroke="url(#orvCroissantGrad)"
              strokeWidth="16"
            />
            <path d="M 88 73 C 96 66, 102 82, 92 92" stroke="#FFF6DB" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
            <path d="M 104 65 C 110 60, 114 78, 106 88" stroke="#FFF6DB" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
            <path d="M 120 62 C 124 60, 124 80, 120 88" stroke="#FFF6DB" strokeWidth="2.6" strokeLinecap="round" opacity="0.82" />
            <path d="M 136 65 C 130 60, 126 78, 134 88" stroke="#FFF6DB" strokeWidth="2.4" strokeLinecap="round" opacity="0.75" />
            <path d="M 152 73 C 144 66, 138 82, 148 92" stroke="#FFF6DB" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
            <ellipse cx="120" cy="108" rx="30" ry="20" stroke="#7A5616" strokeWidth="1" opacity="0.4" />
          </svg>
        );

      default:
        return (
          <svg
            viewBox="0 0 240 180"
            className="w-full h-full"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="orvDefaultGoldGrad" x1="70" y1="40" x2="170" y2="140" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#F8E4AC" />
                <stop offset="50%" stopColor="#D4A64A" />
                <stop offset="100%" stopColor="#8E6722" />
              </linearGradient>
            </defs>
            <circle cx="120" cy="90" r="40" stroke="url(#orvDefaultGoldGrad)" strokeWidth="8" />
            <circle cx="120" cy="90" r="24" stroke="#7A5616" strokeWidth="1.5" strokeDasharray="3 4" />
          </svg>
        );
    }
  };

  return (
    <div
      className={`relative w-full h-full flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_50%_42%,#2A243B_0%,#15121D_62%,#0B0910_100%)] ${className}`}
    >
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(232, 196, 118, 0.16), transparent 64%)',
        }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-1/3 pointer-events-none"
        style={{
          background:
            'linear-gradient(180deg, transparent 0%, rgba(7, 6, 11, 0.72) 100%)',
        }}
      />
      <div className={compact ? 'w-4/5 h-4/5 relative z-10' : 'w-11/12 h-11/12 relative z-10'}>
        {renderIllustration()}
      </div>
      {!compact && (
        <span className="absolute bottom-3 right-3 px-2.5 py-1 rounded-full hud-surface-dark text-[9px] tracking-[0.16em] uppercase text-[#EAE7F2] z-10">
          {product.hallmark}
        </span>
      )}
    </div>
  );
}
