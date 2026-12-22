// Toast.tsx — Lightweight notification store + viewport using Olive & Silk Botanical tokens.

'use client';

import React, { useEffect } from 'react';
import { create } from 'zustand';
import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

export type ToastVariant = 'success' | 'info' | 'error';

interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (input: { message: string; variant?: ToastVariant }) => void;
  dismissToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  showToast: ({ message, variant = 'success' }) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((state) => ({
      toasts: [...state.toasts.slice(-2), { id, message, variant }],
    }));
  },
  dismissToast: (id) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

const ToastRow: React.FC<{ item: ToastItem; onDismiss: (id: string) => void }> = ({
  item,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => onDismiss(item.id), 3200);
    return () => clearTimeout(timer);
  }, [item.id, onDismiss]);

  const variantClasses: Record<ToastVariant, string> = {
    success: 'bg-deep-forest text-warm-cream border-deep-forest',
    info: 'bg-surface text-ink border-border-subtle',
    error: 'bg-status-error-bg text-status-error border-status-error/30',
  };

  const Icon =
    item.variant === 'error'
      ? AlertCircle
      : item.variant === 'info'
      ? Info
      : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className={`pointer-events-auto flex items-center gap-2.5 rounded-xl border px-3.5 py-2 shadow-[var(--shadow-float)] text-xs sm:text-sm font-medium ${variantClasses[item.variant]}`}
    >
      <Icon
        className={`w-4 h-4 shrink-0 ${
          item.variant === 'success'
            ? 'text-dusty-rose'
            : item.variant === 'info'
            ? 'text-teal'
            : 'text-status-error'
        }`}
        aria-hidden="true"
      />
      <span className="flex-1 leading-snug">{item.message}</span>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Tutup notifikasi"
        className="w-9 h-9 -mr-1.5 rounded-lg flex items-center justify-center opacity-80 hover:opacity-100 transition-opacity cursor-pointer"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useToastStore();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-label="Notifikasi"
      className="fixed top-4 right-4 left-4 sm:left-auto z-[10000] flex flex-col gap-2 sm:w-80 pointer-events-none"
    >
      {toasts.map((item) => (
        <ToastRow key={item.id} item={item} onDismiss={dismissToast} />
      ))}
    </div>
  );
};
