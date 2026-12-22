// Input.tsx — Reusable Input component aligned with Olive & Silk Botanical tokens.
// Re-exports Textarea for backwards compatibility with existing imports.

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  className,
  id,
  ...props
}) => {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-semibold text-ink">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={twMerge(
          clsx(
            'w-full min-h-[44px] px-3.5 py-2.5 bg-surface border border-border-subtle rounded-lg text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-teal/25 focus:border-teal transition-colors duration-200 disabled:bg-soft-sand disabled:cursor-not-allowed',
            error && 'border-status-error focus:ring-status-error/25 focus:border-status-error',
            className
          )
        )}
        {...props}
      />
      {error && <p className="text-xs text-status-error font-medium">{error}</p>}
    </div>
  );
};

export { Textarea } from './Textarea';
export type { TextareaProps } from './Textarea';
