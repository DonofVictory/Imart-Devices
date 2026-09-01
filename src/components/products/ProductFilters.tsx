import React from 'react';
import type { ProductCategory } from '../../types/product';
import { Smartphone, Laptop, Speaker } from 'lucide-react';

interface ProductFiltersProps {
  selectedCategory: ProductCategory | 'all';
  onCategoryChange: (cat: ProductCategory | 'all') => void;
}

export const ProductFilters: React.FC<ProductFiltersProps> = ({
  selectedCategory,
  onCategoryChange,
}) => {
  const categories: { id: ProductCategory | 'all'; label: string; icon?: React.ReactNode; badge?: string }[] = [
    { id: 'all', label: 'All Devices' },
    { id: 'iphone', label: 'iPhones', icon: <Smartphone className="w-3.5 h-3.5" />, badge: 'Top Seller' },
    { id: 'samsung', label: 'Samsung Galaxys', icon: <Smartphone className="w-3.5 h-3.5 text-blue-500" />, badge: 'Available' },
    { id: 'pixel', label: 'Google Pixel', icon: <Smartphone className="w-3.5 h-3.5 text-purple-400" />, badge: 'Available' },
    { id: 'accessories', label: 'Speakers & iPads', icon: <Speaker className="w-3.5 h-3.5 text-emerald-400" />, badge: 'Brand New' },
    { id: 'laptop', label: 'Laptops', icon: <Laptop className="w-3.5 h-3.5 text-amber-400" />, badge: 'Workstations' },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      {categories.map((cat) => {
        const isActive = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
              isActive
                ? 'bg-purple-600 text-white shadow-md shadow-purple-500/25 dark:bg-purple-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-purple-100 dark:border-purple-900/60 hover:border-purple-300 dark:hover:border-purple-800'
            }`}
          >
            {cat.icon}
            <span>{cat.label}</span>
            {cat.badge && (
              <span
                className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-medium ${
                  isActive
                    ? 'bg-purple-800 text-purple-100'
                    : 'bg-purple-100 dark:bg-purple-950 text-purple-800 dark:text-purple-300'
                }`}
              >
                {cat.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
