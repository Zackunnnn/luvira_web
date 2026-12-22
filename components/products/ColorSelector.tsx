import React from 'react';
import { ColorVariant } from '@/types/product';
import { Check } from 'lucide-react';

interface ColorSelectorProps {
  variants: ColorVariant[];
  selectedVariant: ColorVariant;
  onSelect: (variant: ColorVariant) => void;
}

export const ColorSelector: React.FC<ColorSelectorProps> = ({
  variants,
  selectedVariant,
  onSelect,
}) => {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs gap-2">
        <span className="text-ink-muted font-medium">Warna:</span>
        <span className="font-semibold text-deep-forest truncate">{selectedVariant.name}</span>
      </div>
      <div className="flex items-center flex-wrap -mx-1.5">
        {variants.map((variant) => {
          const isSelected = variant.id === selectedVariant.id;
          const upperHex = variant.hex.toUpperCase();
          const isLight =
            upperHex === '#FFFDF9' || upperHex === '#F7FAFC' || upperHex === '#FDFBF7' || upperHex === '#FAF7F2';
          return (
            <button
              type="button"
              key={variant.id}
              onClick={() => onSelect(variant)}
              className="w-11 h-11 rounded-full flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40"
              title={variant.name}
              aria-label={`Pilih warna ${variant.name}`}
              aria-pressed={isSelected}
            >
              <span
                className={`w-7 h-7 rounded-full transition-transform duration-150 flex items-center justify-center border-2 ${
                  isSelected
                    ? 'border-deep-forest scale-110 ring-2 ring-deep-forest/20'
                    : 'border-border-subtle hover:scale-105'
                }`}
                style={{ backgroundColor: variant.hex }}
              >
                {isSelected && (
                  <Check className={`w-3.5 h-3.5 ${isLight ? 'text-deep-forest' : 'text-surface'}`} />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
