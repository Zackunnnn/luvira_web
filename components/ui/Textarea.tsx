// Textarea.tsx — Reusable Textarea component aligned with Input and Olive & Silk Botanical tokens.

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export const Textarea: React.FC<TextareaProps> = ({
  label,
  error,
  className,
  id,
  rows = 3,
  ...props
}) => {
  const textareaId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="w-full space-y-1.5">
      {label && (
        <label htmlFor={textareaId} className="block text-xs font-semibold text-ink">
          {label}
        </label>
      )}
      <textarea
        id={textareaId}
        rows={rows}
        className={twMerge(
          clsx(
            'w-full min-h-[88px] px-3.5 py-2.5 bg-surface border border-border-subtle rounded-lg text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:ring-2 focus:ring-teal/25 focus:border-teal transition-colors duration-200 resize-y disabled:bg-soft-sand disabled:cursor-not-allowed',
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
