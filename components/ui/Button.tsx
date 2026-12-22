// Button.tsx — Reusable Button component with Olive & Silk Botanical tokens.
// Exports buttonVariants helper so <Link> elements can share exact button styles.

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export type ButtonVariant = 'primary' | 'secondary' | 'teal' | 'outline' | 'ghost' | 'rose';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface ButtonVariantsOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
}

export function buttonVariants({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
}: ButtonVariantsOptions = {}) {
  const baseStyles =
    'inline-flex items-center justify-center font-semibold rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:pointer-events-none cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 focus-visible:ring-offset-2 focus-visible:ring-offset-warm-cream';

  const variants: Record<ButtonVariant, string> = {
    primary: 'bg-deep-forest text-warm-cream hover:bg-deep-forest-hover',
    secondary: 'bg-teal text-warm-cream hover:bg-teal-hover',
    teal: 'bg-teal text-warm-cream hover:bg-teal-hover',
    rose: 'bg-dusty-rose text-deep-forest hover:bg-dusty-rose-hover',
    outline: 'border border-deep-forest text-deep-forest bg-transparent hover:bg-soft-sand',
    ghost: 'text-ink-muted bg-transparent hover:bg-soft-sand hover:text-ink',
  };

  const sizes: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-xs gap-1.5 min-h-[36px]',
    md: 'px-4 py-2.5 text-sm gap-2 min-h-[44px]',
    lg: 'px-6 py-3 text-base gap-2.5 min-h-[48px]',
  };

  return twMerge(clsx(baseStyles, variants[variant], sizes[size], fullWidth && 'w-full', className));
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  className,
  children,
  ...props
}) => {
  return (
    <button
      className={buttonVariants({ variant, size, fullWidth, className })}
      {...props}
    >
      {children}
    </button>
  );
};
