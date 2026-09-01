import React from 'react';
import { clsx } from 'clsx';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div
      className={clsx(
        'animate-pulse rounded-xl bg-purple-100/60 dark:bg-purple-950/40',
        className
      )}
    />
  );
};

export const ProductSkeletonCard: React.FC = () => {
  return (
    <div className="rounded-2xl border border-purple-100 dark:border-purple-900/40 p-4 bg-white dark:bg-slate-900 flex flex-col gap-4 shadow-sm">
      <Skeleton className="h-48 w-full rounded-xl" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-10 w-24 rounded-xl" />
      </div>
    </div>
  );
};
