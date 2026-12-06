'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Delete, Lock } from 'lucide-react';
import { focusRing, ink, muted } from './AdminUI';

interface PasscodeScreenProps {
  pin: string;
  error: boolean;
  errorMessage: string;
  lockedOut: boolean;
  shakeKey: number;
  onDigit: (digit: string) => void;
  onDelete: () => void;
  onClear: () => void;
  onTyped: (value: string) => void;
  onSubmit: (e?: React.FormEvent) => void;
}

const KEYS = [
  { num: '1', sub: '' },
  { num: '2', sub: 'ABC' },
  { num: '3', sub: 'DEF' },
  { num: '4', sub: 'GHI' },
  { num: '5', sub: 'JKL' },
  { num: '6', sub: 'MNO' },
  { num: '7', sub: 'PQRS' },
  { num: '8', sub: 'TUV' },
  { num: '9', sub: 'WXYZ' },
];

const keyClass = `mx-auto flex h-[72px] w-[72px] flex-col items-center justify-center rounded-full bg-[#F5F5F7] dark:bg-[#1D1D1F] ${ink} transition-colors hover:bg-[#E8E8ED] dark:hover:bg-[#2C2C2E] active:bg-[#D2D2D7] dark:active:bg-[#3A3A3C] cursor-pointer select-none disabled:opacity-30 disabled:cursor-not-allowed ${focusRing}`;

/** Lock screen for the admin area: an iPhone-style passcode pad. */
export function PasscodeScreen({
  pin,
  error,
  errorMessage,
  lockedOut,
  shakeKey,
  onDigit,
  onDelete,
  onClear,
  onTyped,
  onSubmit,
}: PasscodeScreenProps) {
  return (
    <div className="apple-type min-h-screen w-full bg-white dark:bg-black flex flex-col items-center justify-center px-4 py-12">
      <motion.div
        key={shakeKey}
        initial={{ opacity: 0, y: 12 }}
        animate={error ? { x: [-10, 10, -7, 7, -3, 3, 0], opacity: 1, y: 0 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.32, 0.72, 0, 1] }}
        className="w-full max-w-[340px] text-center"
      >
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F5F7] dark:bg-[#1D1D1F]">
          <Lock className={`h-5 w-5 ${ink}`} strokeWidth={1.75} />
        </span>
        <h1 className={`mt-5 text-[28px] font-semibold tracking-[-0.015em] ${ink}`}>Enter passcode</h1>
        <p className={`mt-1 text-[15px] ${muted}`}>iMart Devices admin</p>

        {/* Dots */}
        <div className="mt-7 flex items-center justify-center gap-4" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => {
            const filled = pin.length > i;
            return (
              <span
                key={i}
                className={`h-3.5 w-3.5 rounded-full border-[1.5px] transition-colors duration-150 ${
                  error
                    ? 'border-[#D70015] bg-[#D70015]'
                    : filled
                    ? 'border-[#1D1D1F] bg-[#1D1D1F] dark:border-[#F5F5F7] dark:bg-[#F5F5F7]'
                    : 'border-[#86868B]'
                }`}
              />
            );
          })}
        </div>

        <p role="alert" className="mt-4 min-h-[20px] text-[14px] text-[#D70015] dark:text-[#FF6961]">
          {error || lockedOut ? errorMessage || 'Incorrect passcode. Try again.' : ''}
        </p>

        {/* Keypad */}
        <div className="mt-4 grid grid-cols-3 gap-x-6 gap-y-4">
          {KEYS.map((k) => (
            <button
              key={k.num}
              type="button"
              disabled={lockedOut}
              onClick={() => onDigit(k.num)}
              className={keyClass}
              aria-label={k.num}
            >
              <span className="text-[30px] font-light leading-none">{k.num}</span>
              {k.sub && <span className="mt-0.5 text-[9px] font-semibold tracking-[0.18em] text-[#86868B]">{k.sub}</span>}
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className={`mx-auto h-[72px] w-[72px] rounded-full text-[15px] ${ink} cursor-pointer ${focusRing}`}
          >
            Clear
          </button>
          <button type="button" disabled={lockedOut} onClick={() => onDigit('0')} className={keyClass} aria-label="0">
            <span className="text-[30px] font-light leading-none">0</span>
          </button>
          <button
            type="button"
            onClick={onDelete}
            aria-label="Delete last digit"
            className={`mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full ${ink} cursor-pointer ${focusRing}`}
          >
            <Delete className="h-6 w-6" strokeWidth={1.5} />
          </button>
        </div>

        {/* Keyboard entry */}
        <form onSubmit={onSubmit} className="mt-8">
          <label htmlFor="admin-pin" className="sr-only">
            Passcode
          </label>
          <input
            id="admin-pin"
            type="password"
            inputMode="numeric"
            autoComplete="off"
            maxLength={8}
            value={pin}
            onChange={(e) => onTyped(e.target.value)}
            placeholder="Or type it and press Enter"
            disabled={lockedOut}
            className={`h-11 w-full rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black px-4 text-center text-[15px] ${ink} placeholder:text-[#86868B] focus:outline-none focus:border-[#7A0C2E] dark:focus:border-[#FDA4AF]`}
          />
        </form>

        <Link
          href="/"
          className={`mt-6 inline-block text-[14px] text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline underline-offset-2 rounded ${focusRing}`}
        >
          Back to the store
        </Link>
      </motion.div>
    </div>
  );
}
