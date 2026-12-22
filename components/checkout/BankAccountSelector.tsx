'use client';

import React, { useState } from 'react';
import { MANUAL_PAYMENT_ACCOUNTS, PaymentAccount } from '@/lib/payment-accounts';
import { Copy, Check, Building2 } from 'lucide-react';
import { useToastStore } from '@/components/ui/Toast';

export default function BankAccountSelector() {
  const [selectedId, setSelectedId] = useState<string>(MANUAL_PAYMENT_ACCOUNTS[0]?.id || '');
  const [copiedNumber, setCopiedNumber] = useState<string | null>(null);
  const showToast = useToastStore((s) => s.showToast);

  const handleCopy = (account: PaymentAccount) => {
    navigator.clipboard.writeText(account.accountNumber);
    setCopiedNumber(account.accountNumber);
    showToast({
      message: `Nomor rekening ${account.bankName} disalin`,
      variant: 'success',
    });
    setTimeout(() => setCopiedNumber(null), 2000);
  };

  return (
    <div className="space-y-2.5 pt-2">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted mb-1">
        <Building2 className="w-3.5 h-3.5 text-teal" aria-hidden="true" />
        <span>Pilih Rekening Tujuan Transfer:</span>
      </div>

      <div className="space-y-2">
        {MANUAL_PAYMENT_ACCOUNTS.map((account: PaymentAccount) => {
          const isSelected = selectedId === account.id;
          const isCopied = copiedNumber === account.accountNumber;

          return (
            <div
              key={account.id}
              onClick={() => setSelectedId(account.id)}
              className={`p-3.5 rounded-xl border transition-colors cursor-pointer ${
                isSelected
                  ? 'border-deep-forest bg-soft-sand'
                  : 'border-border-subtle bg-surface hover:border-olive/50'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-start gap-2.5">
                  <input
                    type="radio"
                    name="selectedBankAccount"
                    checked={isSelected}
                    onChange={() => setSelectedId(account.id)}
                    className="mt-1 h-4 w-4 accent-deep-forest"
                  />
                  <div>
                    <p className="text-xs font-bold text-deep-forest">{account.bankName}</p>
                    <p className="text-sm font-bold font-mono tracking-wide text-teal tabular-nums">
                      {account.accountNumber}
                    </p>
                    <p className="text-xs text-ink-muted">a.n. {account.accountHolder}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleCopy(account);
                  }}
                  className="inline-flex min-h-[44px] items-center gap-1.5 px-3 text-xs font-semibold rounded-lg border border-border-subtle bg-surface text-deep-forest hover:bg-deep-forest hover:text-warm-cream transition-colors shrink-0 cursor-pointer"
                  title="Salin Nomor Rekening"
                >
                  {isCopied ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-teal" />
                      <span>Tersalin</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Salin</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
