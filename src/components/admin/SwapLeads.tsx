'use client';

import React, { useState } from 'react';
import { formatCurrency } from '../../utils/currencyFormatter';
import { swapLeadStatus, type SwapLead, type SwapLeadStatus } from '../../services/swapService';
import { Chip, focusRing, ink, linkButton, muted, panel, primaryPill, secondaryPill } from './AdminUI';

export type LeadFilter = 'all' | SwapLeadStatus;

const STATUS: Record<SwapLeadStatus, { label: string; dot: string }> = {
  pending: { label: 'New', dot: 'bg-[#FF9F0A]' },
  contacted: { label: 'Contacted', dot: 'bg-[#0A84FF]' },
  closed: { label: 'Closed', dot: 'bg-[#86868B]' },
};

const FILTERS: { id: LeadFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'pending', label: 'New' },
  { id: 'contacted', label: 'Contacted' },
  { id: 'closed', label: 'Closed' },
];

/** "0803 123 4567" and "+234 803…" both become the international form WhatsApp needs. */
function whatsappNumber(phone: string): string | null {
  let digits = phone.replace(/\D/g, '').replace(/^00/, '');
  if (digits.startsWith('2340')) digits = `234${digits.slice(4)}`;
  else if (/^0\d{10}$/.test(digits)) digits = `234${digits.slice(1)}`;
  else if (/^[789]\d{9}$/.test(digits)) digits = `234${digits}`;
  return digits.length >= 10 ? digits : null;
}

/** Saved names often already include the storage ("iPhone 15 128GB"). */
function deviceName(name: string | null, storage: string | null): string {
  if (!name) return 'Not given';
  return storage && !name.toLowerCase().includes(storage.toLowerCase()) ? `${name} ${storage}` : name;
}

interface SwapLeadsProps {
  leads: SwapLead[];
  loaded: boolean;
  failed: boolean;
  filter: LeadFilter;
  onFilter: (filter: LeadFilter) => void;
  onRetry: () => void;
  onStatus: (lead: SwapLead, status: SwapLeadStatus) => Promise<void>;
}

/** Customers who asked for a swap estimate, with ways to reach them. */
export function SwapLeads({ leads, loaded, failed, filter, onFilter, onRetry, onStatus }: SwapLeadsProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const shown = filter === 'all' ? leads : leads.filter((l) => swapLeadStatus(l) === filter);

  const changeStatus = async (lead: SwapLead, status: SwapLeadStatus) => {
    setBusyId(lead.id);
    await onStatus(lead, status);
    setBusyId(null);
  };

  return (
    <section aria-label="Swap leads" className="pt-6">
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0 scrollbar-none">
        {FILTERS.map((f) => (
          <Chip
            key={f.id}
            active={filter === f.id}
            onClick={() => onFilter(f.id)}
            count={f.id === 'all' ? leads.length : leads.filter((l) => swapLeadStatus(l) === f.id).length}
          >
            {f.label}
          </Chip>
        ))}
      </div>
      <p className={`mt-3 text-[14px] ${muted}`}>
        People who asked for a swap estimate on the swap page or in the chat. Only use their details to follow up on it.
      </p>

      {failed ? (
        <div className={`mt-6 rounded-[18px] ${panel} p-8 text-center`} role="alert">
          <p className={`text-[17px] ${ink}`}>Couldn&apos;t load the swap leads.</p>
          <button type="button" onClick={onRetry} className={`${secondaryPill} mt-4`}>
            Try again
          </button>
        </div>
      ) : shown.length === 0 ? (
        <p className={`mt-6 rounded-[18px] ${panel} p-8 text-center text-[17px] ${muted}`}>
          {!loaded ? 'Loading…' : leads.length ? 'No leads here.' : 'No swap leads yet.'}
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {shown.map((lead) => {
            const status = swapLeadStatus(lead);
            const from = deviceName(lead.current_device, lead.current_storage);
            const to = deviceName(lead.target_device, lead.target_storage);
            const number = lead.customer_phone ? whatsappNumber(lead.customer_phone) : null;
            const greeting = `Hello${lead.customer_name ? ` ${lead.customer_name}` : ''}, this is iMart Devices. You asked about swapping your ${from} for the ${to}. Are you still interested?`;
            const condition = [
              lead.current_condition,
              lead.screen_condition && `Screen: ${lead.screen_condition}`,
              lead.battery_health && `Battery: ${lead.battery_health}`,
              lead.biometrics_status && `Face ID / fingerprint: ${lead.biometrics_status}`,
              lead.screen_changed === 'Yes' && 'Screen changed',
              lead.battery_changed === 'Yes' && 'Battery changed',
            ].filter(Boolean);

            return (
              <li key={lead.id} className={`rounded-[18px] ${panel} p-5 sm:p-6`}>
                <p className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] ${muted}`}>
                  <span className="inline-flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${STATUS[status].dot}`} aria-hidden="true" />
                    {STATUS[status].label}
                  </span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={lead.created_at}>
                    {new Date(lead.created_at).toLocaleString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: 'numeric',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </time>
                  {lead.calculation_id && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{lead.calculation_id}</span>
                    </>
                  )}
                </p>

                <div className="mt-3 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-start">
                  <div className="min-w-0">
                    <p className={`text-[17px] font-semibold leading-snug ${ink}`}>
                      {from} <span className={`font-normal ${muted}`}>to</span> {to}
                      {lead.target_condition_type && (
                        <span className={`font-normal ${muted}`}> ({lead.target_condition_type})</span>
                      )}
                    </p>
                    {condition.length > 0 && <p className={`mt-1 text-[14px] ${muted}`}>{condition.join(', ')}</p>}

                    <p className={`mt-3 break-words text-[15px] ${ink}`}>
                      {lead.customer_name && <span className="block">{lead.customer_name}</span>}
                      {lead.customer_email && (
                        <a href={`mailto:${encodeURIComponent(lead.customer_email)}`} className={`${linkButton} !text-[15px] block w-fit max-w-full`}>
                          {lead.customer_email}
                        </a>
                      )}
                      {lead.customer_phone && (
                        <a href={`tel:${lead.customer_phone.replace(/[^\d+]/g, '')}`} className={`${linkButton} !text-[15px] block w-fit`}>
                          {lead.customer_phone}
                        </a>
                      )}
                      {!lead.customer_email && !lead.customer_phone && <span className={muted}>No contact details</span>}
                    </p>
                  </div>

                  <dl className="grid grid-cols-[auto_auto] justify-between gap-x-8 gap-y-1 text-[14px] lg:min-w-[260px]">
                    <dt className={muted}>Their phone</dt>
                    <dd className={`text-right tabular-nums ${ink}`}>{formatCurrency(lead.estimated_trade_value ?? undefined)}</dd>
                    <dt className={muted}>New phone</dt>
                    <dd className={`text-right tabular-nums ${ink}`}>{formatCurrency(lead.target_retail_price ?? undefined)}</dd>
                    <dt className={`font-semibold ${ink}`}>{lead.is_upgrade === false ? 'You pay them' : 'They pay you'}</dt>
                    <dd className={`text-right font-semibold tabular-nums ${ink}`}>{formatCurrency(lead.net_difference ?? undefined)}</dd>
                  </dl>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  {number ? (
                    <a
                      href={`https://wa.me/${number}?text=${encodeURIComponent(greeting)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${primaryPill} !h-9 !text-[14px]`}
                    >
                      WhatsApp
                    </a>
                  ) : (
                    lead.customer_email && (
                      <a
                        href={`mailto:${encodeURIComponent(lead.customer_email)}?subject=${encodeURIComponent('Your iMart Devices swap estimate')}&body=${encodeURIComponent(greeting)}`}
                        className={`${primaryPill} !h-9 !text-[14px]`}
                      >
                        Email
                      </a>
                    )
                  )}
                  {status !== 'contacted' && (
                    <button type="button" disabled={busyId === lead.id} onClick={() => changeStatus(lead, 'contacted')} className={secondaryPill}>
                      Mark contacted
                    </button>
                  )}
                  {status !== 'closed' && (
                    <button type="button" disabled={busyId === lead.id} onClick={() => changeStatus(lead, 'closed')} className={secondaryPill}>
                      Close
                    </button>
                  )}
                  {status !== 'pending' && (
                    <button type="button" disabled={busyId === lead.id} onClick={() => changeStatus(lead, 'pending')} className={`${linkButton} ${focusRing} px-2`}>
                      Move to new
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
