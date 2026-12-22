// Card.tsx — Reusable Card primitives using Olive & Silk Botanical tokens.

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface CardSectionProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
}

export const Card: React.FC<CardSectionProps> = ({ className, children, ...props }) => {
  return (
    <div
      className={twMerge(
        clsx(
          'bg-surface border border-border-subtle rounded-xl shadow-[var(--shadow-subtle)]',
          className
        )
      )}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardHeader: React.FC<CardSectionProps> = ({ className, children, ...props }) => {
  return (
    <div
      className={twMerge(clsx('px-5 py-4 border-b border-border-subtle', className))}
      {...props}
    >
      {children}
    </div>
  );
};

export const CardContent: React.FC<CardSectionProps> = ({ className, children, ...props }) => {
  return (
    <div className={twMerge(clsx('p-5', className))} {...props}>
      {children}
    </div>
  );
};

export const CardFooter: React.FC<CardSectionProps> = ({ className, children, ...props }) => {
  return (
    <div
      className={twMerge(clsx('px-5 py-4 border-t border-border-subtle', className))}
      {...props}
    >
      {children}
    </div>
  );
};
