// BrandLogo.tsx — Official Luvira logo component with explicit responsive sizes.

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';

export interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  asLink?: boolean;
  theme?: 'light' | 'dark';
  priority?: boolean;
}

const heightMap = {
  sm: 40,
  md: 56,
  lg: 72,
};

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  className = '',
  asLink = true,
  theme = 'light',
  priority = false,
}) => {
  const h = heightMap[size];
  const isDark = theme === 'dark';

  const content = (
    <div
      className={`inline-flex items-center justify-center ${
        isDark ? 'bg-warm-cream rounded-xl px-3 py-1.5' : ''
      } ${className}`}
      style={{ height: h + (isDark ? 12 : 0) }}
    >
      <Image
        src="/logo-luvira.png"
        alt="Luvira"
        width={672}
        height={374}
        sizes="(max-width: 640px) 120px, 160px"
        style={{ height: h, width: 'auto' }}
        className="object-contain"
        priority={priority}
      />
    </div>
  );

  if (asLink) {
    return (
      <Link
        className="inline-flex min-h-[44px] items-center hover:opacity-90 transition-opacity cursor-pointer"
        href="/"
      >
        {content}
      </Link>
    );
  }

  return content;
};
