// Modal.tsx — Accessible portal dialog using Olive & Silk Botanical tokens.
// Supports Escape key close, backdrop click close, body scroll lock, and ARIA dialog roles.

'use client';

import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: React.ReactNode;
  ariaLabel?: string;
  children: React.ReactNode;
  className?: string;
  id?: string;
  backdropId?: string;
  closeButtonId?: string;
  hideHeader?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  ariaLabel,
  children,
  className,
  id,
  backdropId,
  closeButtonId,
  hideHeader = false,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !mounted || typeof document === 'undefined') return null;

  return createPortal(
    <div
      id={backdropId}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-deep-forest/55 p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        id={id}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || (typeof title === 'string' ? title : 'Dialog')}
        onClick={(e) => e.stopPropagation()}
        className={twMerge(
          clsx(
            'relative bg-surface w-full max-w-lg max-h-[92vh] rounded-2xl border border-border-subtle shadow-[var(--shadow-float)] overflow-hidden flex flex-col my-auto',
            className
          )
        )}
      >
        {!hideHeader && (
          <div className="px-5 py-3.5 border-b border-border-subtle bg-warm-cream flex items-center justify-between gap-3 shrink-0">
            <div className="min-w-0 flex-1">{title}</div>
            <button
              type="button"
              id={closeButtonId}
              onClick={onClose}
              aria-label="Tutup Dialog"
              className="w-11 h-11 rounded-lg text-ink-muted hover:text-deep-forest hover:bg-soft-sand flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body
  );
};
