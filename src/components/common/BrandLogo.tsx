import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  variant?: 'default' | 'white';
  className?: string;
}

/** The iMart shopping cart mark, drawn in the current text colour. */
export const BrandCartIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {/* Shopping Cart Body */}
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
    {/* Wheel 1 */}
    <circle cx="10" cy="20.5" r="1.5" fill="currentColor" />
    {/* Wheel 2 */}
    <circle cx="18" cy="20.5" r="1.5" fill="currentColor" />
    {/* Internal speed shelf lines */}
    <line x1="8.5" y1="9.5" x2="19.5" y2="9.5" strokeWidth="1.8" />
    <line x1="8.5" y1="13" x2="19.5" y2="13" strokeWidth="1.8" />
  </svg>
);

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showTagline = true,
  variant = 'default',
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const titleSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  const taglineSizes = {
    sm: 'text-[9px]',
    md: 'text-[10px]',
    lg: 'text-xs',
  };

  const isWhite = variant === 'white';

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Burgundy Icon Box with Shopping Cart */}
      <div
        className={`${iconSizes[size]} rounded-lg bg-[#7A0C2E] flex items-center justify-center text-white shrink-0`}
      >
        <BrandCartIcon />
      </div>

      {/* Brand Typography */}
      <div className="flex flex-col justify-center leading-none">
        <div
          className={`font-bold tracking-tight ${isWhite ? 'text-white' : 'text-slate-950 dark:text-white'
            } ${titleSizes[size]} flex items-baseline gap-1 font-heading`}
        >
          <span>iMart</span>
          <span
            className={`font-semibold ${isWhite ? 'text-rose-300' : 'text-[#7A0C2E] dark:text-[#FDA4AF]'
              }`}
          >
            devices.
          </span>
        </div>
        {showTagline && (
          <span
            className={`${isWhite
                ? 'text-slate-400'
                : 'text-slate-500 dark:text-slate-400'
              } font-normal italic tracking-wide mt-0.5 ${taglineSizes[size]}`}
          >
            ...gadgets you can trust...
          </span>
        )}
      </div>
    </div>
  );
};
