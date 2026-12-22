// Skeleton.tsx — Loading placeholder primitive using Soft Sand token.

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const Skeleton: React.FC<SkeletonProps> = ({ className, ...props }) => {
  return (
    <div
      aria-hidden="true"
      className={twMerge(clsx('bg-soft-sand animate-pulse rounded-lg', className))}
      {...props}
    />
  );
};
