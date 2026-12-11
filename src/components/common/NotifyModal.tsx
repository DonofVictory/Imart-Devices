'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import type { Product } from '../../types/product';
import { saveRestockRequest } from '../../services/restockService';
import { notifySchema } from '../../utils/validationSchemas';

interface NotifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: Product | null;
}

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';
// 16px or larger, so iPhones don't zoom in when a field is tapped.
const field =
  'w-full h-12 rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black px-4 text-[17px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] focus:outline-none focus:border-[#7A0C2E] dark:focus:border-[#FDA4AF] focus:ring-2 focus:ring-[#7A0C2E]/15 dark:focus:ring-[#FDA4AF]/20';
const pill = `w-full rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] text-white py-3 text-[17px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${focusRing}`;

/** Takes a customer's contact details so the store can tell them when a phone is back. */
export const NotifyModal: React.FC<NotifyModalProps> = ({ isOpen, onClose, product }) =>
  isOpen && product ? <NotifySheet product={product} onClose={onClose} /> : null;

function NotifySheet({ product, onClose }: { product: Product; onClose: () => void }) {
  const reduceMotion = useReducedMotion();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [state, setState] = useState<'form' | 'saving' | 'saved' | 'failed'>('form');
  const [error, setError] = useState<{ field: 'email' | 'phone'; text: string } | null>(null);

  const sheetRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  // Keeps keyboard focus inside the sheet, and returns it when the sheet closes.
  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current();
      if (e.key !== 'Tab') return;
      const items = sheetRef.current?.querySelectorAll<HTMLElement>('button:not([disabled]), input, a[href]');
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || active === sheetRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && active === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
      opener?.focus();
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (state === 'saving') return;
    const parsed = notifySchema.safeParse({ email, phone });
    if (!parsed.success) {
      const issue = parsed.error.issues[0];
      setError({ field: issue.path[0] === 'email' ? 'email' : 'phone', text: issue.message });
      return;
    }
    setError(null);
    setState('saving');
    try {
      await saveRestockRequest(product, parsed.data);
      setState('saved');
      sheetRef.current?.focus();
    } catch (err) {
      console.error('Could not save the restock request:', err);
      setState('failed');
    }
  };

  const phoneName =
    product.storage && !product.name.toLowerCase().includes(product.storage.toLowerCase())
      ? `${product.name} ${product.storage}`
      : product.name;
  const whatsappUrl = `https://wa.me/2349091735644?text=${encodeURIComponent(
    `Hello iMart Devices, please let me know when the ${phoneName} is available.`
  )}`;

  return (
    <div className="apple-type fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        ref={sheetRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="notify-title"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        className="relative w-full sm:max-w-md max-h-[92vh] overflow-y-auto bg-white dark:bg-[#1D1D1F] rounded-t-[28px] sm:rounded-[28px] px-6 pt-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-8 focus:outline-none"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="notify-title" className="text-[24px] font-semibold leading-tight tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]">
            {state === 'saved' ? 'You’re on the list.' : 'Get notified.'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`shrink-0 w-9 h-9 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] cursor-pointer ${focusRing}`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {state === 'saved' ? (
          <>
            <p role="status" className="mt-2 text-[17px] leading-[1.45] text-[#6E6E73] dark:text-[#86868B]">
              We&apos;ll contact you when the {phoneName} is available.
            </p>
            <button type="button" onClick={onClose} className={`mt-6 ${pill}`}>
              Done
            </button>
          </>
        ) : (
          <form onSubmit={handleSubmit} noValidate>
            <p className="mt-2 text-[17px] leading-[1.45] text-[#6E6E73] dark:text-[#86868B]">
              Leave your WhatsApp number or email and we&apos;ll tell you when the {phoneName} is available.
            </p>

            {(
              [
                { id: 'phone', label: 'WhatsApp number', type: 'tel', value: phone, set: setPhone, hint: '0803 123 4567' },
                { id: 'email', label: 'Email', type: 'email', value: email, set: setEmail, hint: 'you@example.com' },
              ] as const
            ).map((f) => (
              <div key={f.id} className="mt-4">
                <label htmlFor={`notify-${f.id}`} className="mb-1.5 block text-[14px] text-[#1D1D1F] dark:text-[#F5F5F7]">
                  {f.label}
                </label>
                <input
                  id={`notify-${f.id}`}
                  type={f.type}
                  autoComplete={f.type}
                  value={f.value}
                  onChange={(e) => {
                    f.set(e.target.value);
                    setError(null);
                  }}
                  placeholder={f.hint}
                  aria-invalid={error?.field === f.id}
                  aria-describedby={error?.field === f.id ? 'notify-error' : undefined}
                  className={field}
                />
                {error?.field === f.id && (
                  <p id="notify-error" role="alert" className="mt-1.5 text-[14px] text-[#D70015] dark:text-[#FF6961]">
                    {error.text}
                  </p>
                )}
              </div>
            ))}

            {state === 'failed' && (
              <p role="alert" className="mt-4 text-[15px] leading-[1.45] text-[#D70015] dark:text-[#FF6961]">
                Your request wasn&apos;t saved. Try again, or{' '}
                <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`underline underline-offset-2 rounded ${focusRing}`}>
                  message us on WhatsApp
                </a>
                .
              </p>
            )}

            <button type="submit" disabled={state === 'saving' || (!email.trim() && !phone.trim())} className={`mt-6 ${pill}`}>
              {state === 'saving' ? 'Sending…' : 'Notify me'}
            </button>
            <p className="mt-3 text-center text-[13px] text-[#6E6E73] dark:text-[#86868B]">
              We&apos;ll only use your details to contact you about this phone.
            </p>
          </form>
        )}
      </motion.div>
    </div>
  );
}
