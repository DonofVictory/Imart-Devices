'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import type { Product } from '../../types/product';
import { isBackInStock, type RestockRequest } from '../../services/restockService';
import { leadStatus, type LeadStatus } from '../../services/swapService';
import { whatsappNumber } from '../../utils/whatsapp';
import { Chip, focusRing, ink, linkButton, muted, panel, primaryPill, secondaryPill } from './AdminUI';

export type RestockFilter = 'all' | LeadStatus;

const STATUS: Record<LeadStatus, { label: string; dot: string }> = {
  pending: { label: 'Waiting', dot: 'bg-[#FF9F0A]' },
  contacted: { label: 'Contacted', dot: 'bg-[#0A84FF]' },
  closed: { label: 'Closed', dot: 'bg-[#86868B]' },
};

const FILTERS: { id: RestockFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'Waiting' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'closed', label: 'Closed' },
];

interface RestockRequestsProps {
  requests: RestockRequest[];
  products: Product[];
  state: 'loading' | 'ready' | 'failed' | 'missing';
  filter: RestockFilter;
  onFilter: (filter: RestockFilter) => void;
  onRetry: () => void;
  onStatus: (request: RestockRequest, status: LeadStatus) => Promise<void>;
}

/** Customers who asked to hear when a sold-out phone is back. */
export function RestockRequests({ requests, products, state, filter, onFilter, onRetry, onStatus }: RestockRequestsProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const shown = filter === 'all' ? requests : requests.filter((r) => leadStatus(r) === filter);

  const changeStatus = async (request: RestockRequest, status: LeadStatus) => {
    setBusyId(request.id);
    await onStatus(request, status);
    setBusyId(null);
  };

  return (
    <section aria-label="Restock requests" className="pt-6">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 scrollbar-none">
        {FILTERS.map((f) => (
          <Chip
            key={f.id}
            active={filter === f.id}
            onClick={() => onFilter(f.id)}
            count={f.id === 'all' ? requests.length : requests.filter((r) => leadStatus(r) === f.id).length}
          >
            {f.label}
          </Chip>
        ))}
      </div>
      <p className={`mt-3 text-[14px] ${muted}`}>
        People waiting for a phone. Nothing is sent automatically, so message them once it&apos;s back.
      </p>

      {state === 'failed' || state === 'missing' ? (
        <div className={`mt-6 rounded-[18px] ${panel} p-8 text-center`} role="alert">
          <p className={`text-[17px] ${ink}`}>
            {state === 'missing' ? 'One setup step left.' : "Couldn't load the restock requests."}
          </p>
          {state === 'missing' && (
            <p className={`mt-1 text-[15px] ${muted}`}>Run supabase/restock-requests.sql in the Supabase SQL Editor.</p>
          )}
          <button type="button" onClick={onRetry} className={`${secondaryPill} mt-4`}>
            Try again
          </button>
        </div>
      ) : shown.length === 0 ? (
        <p className={`mt-6 rounded-[18px] ${panel} p-8 text-center text-[17px] ${muted}`}>
          {state === 'loading' ? 'Loading…' : requests.length ? 'No requests here.' : 'No restock requests yet.'}
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {shown.map((request) => {
            const status = leadStatus(request);
            const listed = products.some((p) => p.id === request.product_id);
            const back = isBackInStock(request, products);
            const number = request.customer_phone ? whatsappNumber(request.customer_phone) : null;
            const details = [request.storage, request.condition].filter(Boolean).join(', ');
            const phone =
              request.storage && !request.product_name.toLowerCase().includes(request.storage.toLowerCase())
                ? `${request.product_name} ${request.storage}`
                : request.product_name;
            const message = back
              ? `Hello, this is iMart Devices. The ${phone} you asked about is back in stock. Would you like to order it?`
              : `Hello, this is iMart Devices. You asked us about the ${phone}. `;

            return (
              <li key={request.id} className={`rounded-[18px] ${panel} p-5 sm:p-6`}>
                <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] ${muted}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${STATUS[status].dot}`} aria-hidden="true" />
                    {STATUS[status].label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={request.created_at}>
                    {new Date(request.created_at).toLocaleString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </time>
                </p>

                <p className={`mt-3 text-[17px] font-semibold leading-snug ${ink}`}>
                  {listed ? (
                    <Link href={`/products/${request.product_id}`} target="_blank" className={`hover:underline underline-offset-2 rounded ${focusRing}`}>
                      {request.product_name}
                    </Link>
                  ) : (
                    request.product_name
                  )}
                </p>
                {details && <p className={`mt-0.5 text-[14px] ${muted}`}>{details}</p>}
                <p className={`mt-1 text-[14px] ${back ? 'font-semibold text-[#248A3D] dark:text-[#30D158]' : muted}`}>
                  {back ? 'Back in stock' : listed ? 'Not available yet' : 'No longer in the store'}
                </p>

                <div className={`mt-3 break-words text-[15px] ${ink}`}>
                  {request.customer_phone && (
                    <a href={`tel:${request.customer_phone.replace(/[^\d+]/g, '')}`} className={`${linkButton} !text-[15px] block w-fit`}>
                      {request.customer_phone}
                    </a>
                  )}
                  {request.customer_email && (
                    <a href={`mailto:${encodeURIComponent(request.customer_email)}`} className={`${linkButton} !text-[15px] block w-fit max-w-full`}>
                      {request.customer_email}
                    </a>
                  )}
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {number ? (
                    <a
                      href={`https://wa.me/${number}?text=${encodeURIComponent(message)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${primaryPill} !h-9 !text-[14px]`}
                    >
                      WhatsApp
                    </a>
                  ) : (
                    request.customer_email && (
                      <a
                        href={`mailto:${encodeURIComponent(request.customer_email)}?subject=${encodeURIComponent(`${phone} at iMart Devices`)}&body=${encodeURIComponent(message)}`}
                        className={`${primaryPill} !h-9 !text-[14px]`}
                      >
                        Email
                      </a>
                    )
                  )}
                  {status !== 'contacted' && (
                    <button type="button" disabled={busyId === request.id} onClick={() => changeStatus(request, 'contacted')} className={secondaryPill}>
                      Mark contacted
                    </button>
                  )}
                  {status !== 'closed' && (
                    <button type="button" disabled={busyId === request.id} onClick={() => changeStatus(request, 'closed')} className={secondaryPill}>
                      Close
                    </button>
                  )}
                  {status !== 'pending' && (
                    <button type="button" disabled={busyId === request.id} onClick={() => changeStatus(request, 'pending')} className={`${linkButton} px-2`}>
                      Move to waiting
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
