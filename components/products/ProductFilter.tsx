import React from 'react';
import { Category, FilterCategory } from '@/types/product';
import { Sparkles, Layers, ShieldCheck, Flame, Tag, Folder } from 'lucide-react';
import { DEFAULT_CATEGORIES } from '@/lib/catalog/categories';

interface ProductFilterProps {
  activeFilter: FilterCategory;
  onFilterChange: (filter: FilterCategory) => void;
  categories?: Category[];
}

const ICON_MAP: Record<string, React.ElementType> = {
  Sparkles,
  Layers,
  ShieldCheck,
  Flame,
  Tag,
  Folder,
};

export const ProductFilter: React.FC<ProductFilterProps> = ({
  activeFilter,
  onFilterChange,
  categories = DEFAULT_CATEGORIES,
}) => {
  const allCategories = [
    { id: 'all' as FilterCategory, label: 'Semua Koleksi', iconName: 'Flame' },
    ...categories,
  ];

  return (
    <div className="w-full max-w-7xl mx-auto px-0 sm:px-6 lg:px-12 py-2">
      <div className="flex items-center justify-start md:justify-center gap-2 overflow-x-auto no-scrollbar pb-2 pt-1">
        {allCategories.map((cat) => {
          const Icon = ICON_MAP[cat.iconName] || Tag;
          const isActive = activeFilter === cat.id;

          return (
            <button
              type="button"
              key={cat.id}
              onClick={() => onFilterChange(cat.id)}
              aria-pressed={isActive}
              className={`flex items-center gap-2 min-h-[44px] px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal/40 ${
                isActive
                  ? 'bg-deep-forest text-warm-cream border border-deep-forest'
                  : 'bg-surface text-ink-muted border border-border-subtle hover:bg-soft-sand hover:text-deep-forest'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-dusty-rose' : 'text-teal'}`} />
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
