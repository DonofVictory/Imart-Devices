import React from 'react';
import { clsx } from 'clsx';

export const Skeleton: React.FC<{ className?: string }> = ({ className }) => {
  return (
    <div
      className={clsx(
        'animate-pulse rounded-lg bg-rose-100/60 dark:bg-rose-950/40',
        className
      )}
    />
  );
};

export const ProductSkeletonCard: React.FC = () => {
  return (
    <div className="rounded-xl border border-rose-100 dark:border-rose-900/40 p-4 bg-white dark:bg-slate-900 flex flex-col gap-4">
      <Skeleton className="h-48 w-full rounded-lg" />
      <div className="flex justify-between items-center">
        <Skeleton className="h-4 w-20" />
        <Skeleton className="h-5 w-16 rounded-full" />
      </div>
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex justify-between items-center pt-2">
        <Skeleton className="h-7 w-28" />
        <Skeleton className="h-10 w-24 rounded-lg" />
      </div>
    </div>
  );
};
