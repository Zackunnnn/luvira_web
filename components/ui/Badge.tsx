// Badge.tsx — Reusable Badge (pill/tag) component using Olive & Silk Botanical tokens.
// All variants meet WCAG AA text contrast requirements.

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface BadgeProps {
  variant?: 'primary' | 'secondary' | 'teal' | 'rose' | 'cream' | 'outline';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'primary',
  children,
  className,
}) => {
  const baseStyles =
    'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold tracking-wide';

  const variants = {
    primary: 'bg-deep-forest/10 text-deep-forest border border-deep-forest/20',
    secondary: 'bg-soft-sand text-olive-text border border-olive/30',
    teal: 'bg-teal/10 text-teal border border-teal/25',
    rose: 'bg-dusty-rose/35 text-deep-forest border border-dusty-rose/50',
    cream: 'bg-warm-cream text-ink border border-border-subtle',
    outline: 'border border-border-subtle text-ink-muted',
  };

  return (
    <span className={twMerge(clsx(baseStyles, variants[variant], className))}>
      {children}
    </span>
  );
};
