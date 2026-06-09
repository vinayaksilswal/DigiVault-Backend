import React from 'react';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'icon';
  className?: string;
}

const sizes = {
  sm: { icon: 28, text: 'text-lg' },
  md: { icon: 36, text: 'text-2xl' },
  lg: { icon: 48, text: 'text-3xl' },
};

export default function Logo({ size = 'md', variant = 'full', className = '' }: LogoProps) {
  const s = sizes[size];

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* SVG Vault Icon */}
      <svg
        width={s.icon}
        height={s.icon}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Vault body */}
        <rect x="4" y="8" width="40" height="34" rx="4" fill="#0A1628" />
        <rect x="6" y="10" width="36" height="30" rx="3" fill="#0F2140" />

        {/* Vault door circle */}
        <circle cx="24" cy="25" r="11" stroke="#10B981" strokeWidth="2.5" fill="none" />
        <circle cx="24" cy="25" r="7" stroke="#10B981" strokeWidth="1.5" fill="none" opacity="0.5" />

        {/* Vault handle / dial */}
        <circle cx="24" cy="25" r="3" fill="#10B981" />
        
        {/* Cross lines on dial */}
        <line x1="24" y1="18" x2="24" y2="22" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="24" y1="28" x2="24" y2="32" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="17" y1="25" x2="21" y2="25" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="27" y1="25" x2="31" y2="25" stroke="#10B981" strokeWidth="1.5" strokeLinecap="round" />

        {/* Top bar / header */}
        <rect x="4" y="8" width="40" height="6" rx="4" fill="#0A1628" />
        <circle cx="12" cy="11" r="1.5" fill="#10B981" opacity="0.7" />
        <circle cx="17" cy="11" r="1.5" fill="#10B981" opacity="0.5" />

        {/* Bottom base */}
        <rect x="8" y="40" width="6" height="3" rx="1" fill="#0A1628" />
        <rect x="34" y="40" width="6" height="3" rx="1" fill="#0A1628" />

        {/* Digital sparkle accent */}
        <path d="M38 12 L40 14 L38 16 L36 14 Z" fill="#10B981" opacity="0.8" />
      </svg>

      {/* Text Mark */}
      {variant === 'full' && (
        <span className={`font-bold tracking-tight ${s.text}`}>
          <span className="text-white">Digi</span>
          <span className="text-emerald-400">Vault</span>
        </span>
      )}
    </div>
  );
}
