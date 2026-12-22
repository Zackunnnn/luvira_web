// Select.tsx — Reusable native Select component aligned with Input & Olive & Silk Botanical tokens.

import React from 'react';
import { ChevronDown } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  className,
  id,
  children,
  ...props
}) => {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-semibold text-ink">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          className={twMerge(
            clsx(
              'w-full min-h-[44px] appearance-none px-3.5 pr-10 py-2.5 bg-surface border border-border-subtle rounded-lg text-sm text-ink focus:outline-none focus:ring-2 focus:ring-teal/25 focus:border-teal transition-colors duration-200 disabled:bg-soft-sand disabled:text-ink-muted disabled:cursor-not-allowed',
              error && 'border-status-error focus:ring-status-error/25 focus:border-status-error',
              className
            )
          )}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-ink-muted"
          aria-hidden="true"
        />
      </div>
      {error && <p className="text-xs text-status-error font-medium">{error}</p>}
    </div>
  );
};
