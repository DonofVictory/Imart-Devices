'use client';

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Info, AlertCircle } from 'lucide-react';

export const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

export const ink = 'text-[#1D1D1F] dark:text-[#F5F5F7]';
export const muted = 'text-[#6E6E73] dark:text-[#86868B]';
export const panel = 'bg-[#F5F5F7] dark:bg-[#1D1D1F]';

/** Text inputs and selects share one look. */
export const fieldClass = `w-full h-11 rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black px-3.5 text-[15px] ${ink} placeholder:text-[#86868B] transition-colors focus:outline-none focus:border-[#7A0C2E] dark:focus:border-[#FDA4AF] focus:ring-2 focus:ring-[#7A0C2E]/15 dark:focus:ring-[#FDA4AF]/20`;

export const primaryPill = `inline-flex items-center justify-center gap-1.5 rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white px-5 h-10 text-[15px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${focusRing}`;
export const secondaryPill = `inline-flex items-center justify-center gap-1.5 rounded-full bg-[#E8E8ED] dark:bg-[#2C2C2E] hover:bg-[#DCDCE1] dark:hover:bg-[#3A3A3C] ${ink} px-4 h-9 text-[14px] transition-colors cursor-pointer disabled:opacity-50 ${focusRing}`;
export const linkButton = `text-[14px] text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline underline-offset-2 cursor-pointer ${focusRing} rounded`;

/** iOS-style switch. Green means "on", as on Apple devices. */
export function Switch({
  checked,
  onChange,
  label,
  disabled = false,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`relative inline-flex h-[26px] w-[44px] shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${focusRing} ${
        checked ? 'bg-[#34C759]' : 'bg-[#E9E9EB] dark:bg-[#39393D]'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-[22px] w-[22px] rounded-full bg-white shadow-[0_2px_4px_rgba(0,0,0,0.2)] transition-transform duration-200 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          checked ? 'translate-x-[20px]' : 'translate-x-[2px]'
        }`}
      />
    </button>
  );
}

/** Filter chip, same style as the store's condition chips. */
export function Chip({
  active,
  onClick,
  children,
  count,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 inline-flex items-center gap-1.5 rounded-full px-4 h-9 text-[14px] transition-colors cursor-pointer ${focusRing} ${
        active
          ? 'bg-[#1D1D1F] text-white dark:bg-[#F5F5F7] dark:text-black'
          : `${panel} ${ink} hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E]`
      }`}
    >
      {children}
      {count !== undefined && (
        <span className={`tabular-nums ${active ? 'opacity-70' : 'text-[#86868B]'}`}>{count}</span>
      )}
    </button>
  );
}

export type ToastState = { text: string; type: 'success' | 'info' | 'error' } | null;

/** A small dark pill at the top of the screen. */
export function Toast({ toast }: { toast: ToastState }) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[120] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: [0.32, 0.72, 0, 1] }}
            className="apple-type inline-flex max-w-full items-center gap-2 rounded-full bg-[#1D1D1F]/95 dark:bg-[#F5F5F7]/95 px-4 py-2.5 text-[14px] text-white dark:text-black shadow-[0_12px_32px_rgba(0,0,0,0.25)] backdrop-blur"
          >
            {toast.type === 'error' ? (
              <AlertCircle className="h-4 w-4 shrink-0 text-[#FF6961] dark:text-[#D70015]" />
            ) : toast.type === 'info' ? (
              <Info className="h-4 w-4 shrink-0 opacity-70" />
            ) : (
              <Check className="h-4 w-4 shrink-0 text-[#30D158] dark:text-[#248A3D]" />
            )}
            <span className="truncate">{toast.text}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
