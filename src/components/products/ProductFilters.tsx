'use client';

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
    { id: 'iphone', label: 'iPhones', icon: <Smartphone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />, badge: 'Top Seller' },
    { id: 'samsung', label: 'Samsung Galaxys', icon: <Smartphone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />, badge: 'Available' },
    { id: 'pixel', label: 'Google Pixel', icon: <Smartphone className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />, badge: 'Available' },
    { id: 'accessories', label: 'Speakers & iPads', icon: <Speaker className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />, badge: 'Brand New' },
    { id: 'laptop', label: 'Laptops', icon: <Laptop className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />, badge: 'Workstations' },
  ];

  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      {categories.map((cat) => {
        const isActive = selectedCategory === cat.id;
        return (
          <button
            key={cat.id}
            onClick={() => onCategoryChange(selectedCategory === cat.id && cat.id !== 'all' ? 'all' : cat.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${isActive
                ? 'bg-rose-900 text-white dark:bg-rose-900'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:border-rose-800 dark:hover:border-rose-800'
              }`}
          >
            {cat.icon}
            <span>{cat.label}</span>
            {cat.badge && (
              <span
                className={`text-[9px] uppercase px-1.5 py-0.5 rounded font-medium ${isActive
                    ? 'bg-rose-950 text-rose-100'
                    : 'bg-rose-100 dark:bg-rose-950 text-rose-950 dark:text-rose-300'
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
