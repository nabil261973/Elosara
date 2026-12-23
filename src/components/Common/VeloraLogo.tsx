import React from 'react';

interface HomeSourceLogoProps {
  variant?: 'light' | 'dark' | 'gold' | 'embossed';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showSubtitle?: boolean;
  showOrnament?: boolean;
  subtitleText?: string;
  className?: string;
  titleStyle?: React.CSSProperties;
}

export const HomeSourceLogo: React.FC<HomeSourceLogoProps> = ({
  variant = 'dark',
  size = 'md',
  showSubtitle = false,
  showOrnament = true,
  subtitleText = 'Made with Heart',
  className = '',
  titleStyle,
}) => {
  const iconSizes = {
    sm: 'w-10 h-7',
    md: 'w-16 h-11',
    lg: 'w-28 h-20',
    xl: 'w-44 h-32 sm:w-52 sm:h-36',
  };

  const textSizes = {
    sm: 'text-[11px] tracking-[0.14em]',
    md: 'text-sm sm:text-base tracking-[0.16em]',
    lg: 'text-xl sm:text-2xl tracking-[0.18em]',
    xl: 'text-3xl sm:text-4xl tracking-[0.2em]',
  };

  const subtitleSizes = {
    sm: 'text-[8px]',
    md: 'text-[10px]',
    lg: 'text-xs',
    xl: 'text-xs sm:text-sm',
  };

  const isLight = variant === 'light';
  const isGold = variant === 'gold';
  const isEmbossed = variant === 'embossed';

  const strokeAndFillColor = isLight
    ? '#FFFFFF'
    : isGold
    ? '#D8B46C'
    : isEmbossed
    ? '#24351C'
    : '#113229';

  const titleColor = isLight
    ? 'text-white'
    : isGold
    ? 'text-[#D8B46C]'
    : isEmbossed
    ? 'text-[#24351C]'
    : 'text-[#113229] dark:text-white';

  const subColor = isLight
    ? 'text-emerald-100/80'
    : isGold
    ? 'text-[#C5A059]/85'
    : isEmbossed
    ? 'text-[#4A5942]'
    : 'text-[#5E6A64] dark:text-slate-400';

  const lineColor = isLight
    ? 'bg-white/75'
    : isGold
    ? 'bg-[#C5A059]/80'
    : isEmbossed
    ? 'bg-[#24351C]'
    : 'bg-[#113229] dark:bg-emerald-400';

  const diamondColor = isLight
    ? 'bg-white'
    : isGold
    ? 'bg-[#D8B46C]'
    : isEmbossed
    ? 'bg-[#24351C]'
    : 'bg-[#113229] dark:bg-emerald-400';

  return (
    <div
      className={`flex flex-col items-center justify-center text-center select-none ${className}`}
      dir="ltr"
    >
      {/* HOME SOURCE Emblem matching uploaded image: Curved Arch + House w/ Chimney & 4-Pane Window + Flowing Wave */}
      <div className="relative flex items-center justify-center">
        <svg
          viewBox="0 0 220 138"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={`${iconSizes[size]} transition-transform duration-300`}
          style={
            isEmbossed
              ? { filter: 'drop-shadow(1px 3px 3px rgba(24, 34, 18, 0.32))' }
              : { filter: 'drop-shadow(0px 2px 4px rgba(0, 0, 0, 0.14))' }
          }
        >
          {/* Sweeping Arch Crescent above the house */}
          <path
            d="M 54 66 C 58 22, 114 4, 152 38 C 132 16, 74 18, 59 64 Z"
            fill={strokeAndFillColor}
          />
          <path
            d="M 55 66 C 60 20, 118 6, 154 40"
            stroke={strokeAndFillColor}
            strokeWidth="3.5"
            strokeLinecap="round"
            fill="none"
          />

          {/* Chimney on left roof slope */}
          <rect
            x="45"
            y="49"
            width="9"
            height="25"
            rx="1"
            fill={strokeAndFillColor}
          />

          {/* Pitched House Roof */}
          <path
            d="M 27 89 L 78 46 L 122 83 L 116 88 L 78 56 L 35 92 Z"
            fill={strokeAndFillColor}
          />

          {/* 4-Pane Square Window */}
          <g fill={strokeAndFillColor}>
            <rect x="67" y="69" width="9" height="9" rx="0.8" />
            <rect x="79" y="69" width="9" height="9" rx="0.8" />
            <rect x="67" y="81" width="9" height="9" rx="0.8" />
            <rect x="79" y="81" width="9" height="9" rx="0.8" />
          </g>

          {/* Flowing Organic Wave Swoosh underneath */}
          <path
            d="M 29 102 C 54 126, 86 116, 114 103 C 142 90, 174 114, 198 94 C 180 120, 146 105, 117 114 C 82 126, 48 129, 29 102 Z"
            fill={strokeAndFillColor}
          />
        </svg>
      </div>

      {/* Brand Title: HOME SOURCE */}
      <div className="flex flex-col items-center -mt-1">
        <span
          className={`font-serif font-bold ${textSizes[size]} ${
            titleStyle?.color ? '' : titleColor
          } uppercase whitespace-nowrap`}
          style={{
            fontFamily: "'Playfair Display', Georgia, 'Times New Roman', serif",
            textShadow: isEmbossed ? '1px 2px 3px rgba(24, 34, 18, 0.25)' : undefined,
            ...titleStyle,
          }}
        >
          HOME SOURCE
        </span>

        {/* Signature Horizontal Line - Diamond - Horizontal Line Ornament */}
        {showOrnament && size !== 'sm' && (
          <div className="flex items-center justify-center gap-2.5 w-full max-w-[260px] mt-1.5 px-2">
            <span className={`flex-1 h-[1.5px] rounded-full ${lineColor}`} />
            <span className={`w-2 h-2 rotate-45 shrink-0 ${diamondColor}`} />
            <span className={`flex-1 h-[1.5px] rounded-full ${lineColor}`} />
          </div>
        )}

        {showSubtitle && (
          <span
            className={`font-sans font-medium ${subtitleSizes[size]} ${subColor} tracking-wide mt-1`}
          >
            {subtitleText}
          </span>
        )}
      </div>
    </div>
  );
};

export const VeloraLogo = HomeSourceLogo;
export const OsaraLogo = HomeSourceLogo;
