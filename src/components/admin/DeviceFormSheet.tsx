'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { X, Upload, Image as ImageIcon } from 'lucide-react';
import type {
  Product,
  ProductBrand,
  ProductCategory,
  ProductCondition,
  ProductStatus,
  ConditionType,
  StorageOption,
} from '../../types/product';
import { isSupabaseConfigured, uploadToSupabaseStorage, STORAGE_BUCKETS } from '../../lib/supabase';
import { withMainPrice } from '../../utils/productPricing';
import { getProductFallbackImage, photoPosition } from '../../utils/imageUtils';
import { AppImage } from '../common/AppImage';
import { Switch, fieldClass, focusRing, ink, muted, primaryPill, secondaryPill } from './AdminUI';

interface DeviceFormSheetProps {
  isOpen: boolean;
  onClose: () => void;
  editingProduct: Product | null;
  onSave: (productData: Partial<Product>) => Promise<void>;
}

function Section({ title, children, note }: { title: string; children: React.ReactNode; note?: string }) {
  return (
    <section className="py-6 border-t border-[#D2D2D7]/70 dark:border-[#424245] first:border-t-0 first:pt-2">
      <h3 className={`text-[17px] font-semibold ${ink}`}>{title}</h3>
      {note && <p className={`mt-0.5 text-[14px] ${muted}`}>{note}</p>}
      <div className="mt-4 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, htmlFor, required, children }: { label: string; htmlFor: string; required?: boolean; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={`mb-1.5 block text-[14px] ${ink}`}>
        {label}
        {required && <span className="text-[#7A0C2E] dark:text-[#FDA4AF]"> *</span>}
      </label>
      {children}
    </div>
  );
}

/** SIM choices. "eSIM only" and "eSIM locked" phones get their own cards and filters on the store. */
const SIM_CHOICES = ['Physical + eSIM', 'eSIM only', 'eSIM locked', 'Physical SIM only'];

/** "eSIM only · Silver" → { sim: "eSIM only", note: "Silver" }. Unknown text stays in the note. */
function splitSim(simType?: string): { sim: string; note: string } {
  const parts = (simType ?? '').split(' · ').map((p) => p.trim()).filter(Boolean);
  const known = SIM_CHOICES.find((c) => c.toLowerCase() === parts[0]?.toLowerCase());
  return known ? { sim: known, note: parts.slice(1).join(' · ') } : { sim: '', note: parts.join(' · ') };
}

function joinSim(sim: string, note: string): string | undefined {
  return [sim, note.trim()].filter(Boolean).join(' · ') || undefined;
}

function SimSelect({ id, value, onChange, label }: { id?: string; value: string; onChange: (v: string) => void; label?: string }) {
  return (
    <select id={id} aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className={`${fieldClass} cursor-pointer`}>
      <option value="">Not set</option>
      {SIM_CHOICES.map((c) => (
        <option key={c} value={c}>
          {c}
        </option>
      ))}
    </select>
  );
}

/** Add or edit a device. A sheet from the bottom on phones, a centred panel on larger screens. */
export function DeviceFormSheet({ isOpen, onClose, editingProduct, onSave }: DeviceFormSheetProps) {
  const reduceMotion = useReducedMotion();
  const [name, setName] = useState('');
  const [model, setModel] = useState('');
  const [brand, setBrand] = useState<ProductBrand>('Apple');
  const [category, setCategory] = useState<ProductCategory>('iphone');
  const [condition, setCondition] = useState<ProductCondition>('Brand New');
  const [conditionType, setConditionType] = useState<ConditionType>('Brand New');
  const [price, setPrice] = useState<string>('');
  const [storage, setStorage] = useState('128GB');
  const [badge, setBadge] = useState('');
  const [status, setStatus] = useState<ProductStatus>('available');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [highlightsText, setHighlightsText] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);

  const [storageOptions, setStorageOptions] = useState<StorageOption[]>([]);
  const [newOptStorage, setNewOptStorage] = useState('256GB');
  const [newOptPrice, setNewOptPrice] = useState('');
  const [newOptSim, setNewOptSim] = useState('');
  const [newOptNote, setNewOptNote] = useState('');
  // SIM type of the main storage and price above.
  const [mainSim, setMainSim] = useState('');
  const [mainNote, setMainNote] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onCloseRef.current();
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', onKey);
    };
  }, [isOpen]);

  useEffect(() => {
    if (editingProduct) {
      setName(editingProduct.name);
      setModel(editingProduct.model);
      setBrand(editingProduct.brand);
      setCategory(editingProduct.category);
      setCondition(editingProduct.condition || 'Brand New');
      setConditionType(editingProduct.conditionType || 'Brand New');
      setPrice(typeof editingProduct.price === 'number' ? String(editingProduct.price) : '');
      setStorage(editingProduct.storage || '128GB');
      setBadge(editingProduct.badge || '');
      setStatus(editingProduct.status || 'available');
      setImage(editingProduct.image || '');
      setDescription(editingProduct.description || '');
      setHighlightsText(editingProduct.highlights ? editingProduct.highlights.join('\n') : '');
      setIsFeatured(Boolean(editingProduct.isFeatured));
      setStorageOptions(editingProduct.storageOptions || []);
      const mainOpt = editingProduct.storageOptions?.find((o) => o.storage === editingProduct.storage);
      const main = splitSim(mainOpt?.simType);
      setMainSim(main.sim);
      setMainNote(main.note);
      setNewOptSim(main.sim);
      setNewOptNote('');
    } else {
      setName('');
      setModel('');
      setBrand('Apple');
      setCategory('iphone');
      setCondition('Brand New');
      setConditionType('Brand New');
      setPrice('');
      setStorage('128GB');
      setBadge('');
      setStatus('available');
      setImage('');
      setDescription('');
      setHighlightsText('');
      setIsFeatured(false);
      setStorageOptions([]);
      setMainSim('');
      setMainNote('');
      setNewOptSim('');
      setNewOptNote('');
    }
  }, [editingProduct, isOpen]);

  if (!isOpen) return null;

  const handleImageFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isSupabaseConfigured()) {
      setIsUploadingImage(true);
      const res = await uploadToSupabaseStorage(STORAGE_BUCKETS.PRODUCT_IMAGES, file, file.name);
      setIsUploadingImage(false);
      if (res.url) {
        setImage(res.url);
        return;
      }
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const res = event.target?.result as string;
      if (res) setImage(res);
    };
    reader.readAsDataURL(file);
  };

  const handleAddStorageTier = () => {
    const numPrice = Number(newOptPrice.replace(/[^0-9]/g, ''));
    if (!newOptStorage || isNaN(numPrice) || numPrice <= 0) return;
    setStorageOptions((prev) => [
      ...prev,
      { storage: newOptStorage, price: numPrice, simType: joinSim(newOptSim, newOptNote), status: 'available' },
    ]);
    setNewOptPrice('');
    setNewOptNote('');
  };

  const handleUpdateStorageTier = (idx: number, changes: Partial<StorageOption>) => {
    setStorageOptions((prev) => prev.map((o, i) => (i === idx ? { ...o, ...changes } : o)));
  };

  const handleRemoveStorageTier = (idx: number) => {
    setStorageOptions((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // No price means "Price on request", never ₦0.
    const enteredPrice: number | string = Number(price.replace(/[^0-9]/g, '')) || 'TBD';
    const option = storageOptions.find((o) => o.storage === storage);
    const priceChanged = !editingProduct || enteredPrice !== editingProduct.price;
    // If only the storage option was repriced, follow it instead of undoing the change.
    const mainPrice = !priceChanged && option ? option.price : enteredPrice;
    const highlights = highlightsText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);

    // The main storage's SIM type lives on its storage option, which the store reads.
    // A device saved with only a main price gets that option made for it.
    const mainSimType = joinSim(mainSim, mainNote);
    let options = storageOptions;
    const mainIdx = options.findIndex((o) => o.storage === storage);
    if (mainIdx >= 0) {
      options = options.map((o, i) => (i === mainIdx ? { ...o, simType: mainSimType } : o));
    } else if (options.length === 0 && mainSimType && storage) {
      options = [{ storage, price: mainPrice, simType: mainSimType, status: 'available' }];
    }

    try {
      await onSave({
        name,
        model: model || name,
        brand,
        category,
        condition,
        conditionType,
        storage,
        badge: badge.trim(),
        status,
        image: image || getProductFallbackImage(category, brand),
        description,
        highlights,
        isFeatured,
        ...withMainPrice({ storage, storageOptions: options }, mainPrice),
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="apple-type fixed inset-0 z-[100] flex items-end sm:items-center justify-center sm:p-6">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-labelledby="device-form-title"
        initial={reduceMotion ? false : { opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.32, 0.72, 0, 1] }}
        className="relative flex w-full sm:max-w-[640px] max-h-[92dvh] flex-col overflow-hidden rounded-t-[28px] sm:rounded-[28px] bg-white dark:bg-[#1D1D1F]"
      >
        <div className="sm:hidden flex justify-center pt-2.5" aria-hidden="true">
          <span className="h-1 w-9 rounded-full bg-[#D2D2D7] dark:bg-[#48484A]" />
        </div>

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 sm:px-8 pt-4 sm:pt-7 pb-3">
          <div className="min-w-0">
            <p className={`text-[14px] ${muted}`}>{editingProduct ? 'Edit device' : 'New device'}</p>
            <h2 id="device-form-title" className={`truncate text-[24px] font-semibold tracking-[-0.015em] ${ink}`}>
              {editingProduct ? editingProduct.name : 'Add to the store'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className={`shrink-0 flex h-9 w-9 items-center justify-center rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] ${ink} hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] cursor-pointer ${focusRing}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 overflow-y-auto overscroll-contain px-6 sm:px-8">
            <Section title="The device">
              <Field label="Name" htmlFor="df-name" required>
                <input id="df-name" type="text" required placeholder="iPhone 16 Pro Max" value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
              </Field>
              <Field label="Model" htmlFor="df-model">
                <input id="df-model" type="text" placeholder="Same as the name if left empty" value={model} onChange={(e) => setModel(e.target.value)} className={fieldClass} />
              </Field>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Brand" htmlFor="df-brand">
                  <select id="df-brand" value={brand} onChange={(e) => setBrand(e.target.value as ProductBrand)} className={`${fieldClass} cursor-pointer`}>
                    <option value="Apple">Apple</option>
                    <option value="Samsung">Samsung</option>
                    <option value="Google">Google</option>
                    <option value="HP">HP</option>
                    <option value="Dell">Dell</option>
                    <option value="Other">Other</option>
                  </select>
                </Field>
                <Field label="Category" htmlFor="df-category">
                  <select id="df-category" value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)} className={`${fieldClass} cursor-pointer`}>
                    <option value="iphone">iPhone</option>
                    <option value="samsung">Samsung</option>
                    <option value="pixel">Google Pixel</option>
                    <option value="laptop">Laptop</option>
                    <option value="accessories">Accessories</option>
                  </select>
                </Field>
                <Field label="Condition" htmlFor="df-condition">
                  <select
                    id="df-condition"
                    value={conditionType}
                    onChange={(e) => {
                      const val = e.target.value as ConditionType;
                      setConditionType(val);
                      setCondition(val as ProductCondition);
                    }}
                    className={`${fieldClass} cursor-pointer`}
                  >
                    <option value="Brand New">Brand new</option>
                    <option value="UK Used">UK used</option>
                    <option value="Good Deal">Good deal</option>
                  </select>
                </Field>
              </div>
            </Section>

            <Section title="Price and storage">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="Price (₦), leave empty for “Price on request”" htmlFor="df-price">
                  <input id="df-price" type="text" inputMode="numeric" placeholder="1250000" value={price} onChange={(e) => setPrice(e.target.value)} className={`${fieldClass} tabular-nums`} />
                </Field>
                <Field label="Storage" htmlFor="df-storage">
                  <input id="df-storage" type="text" placeholder="256GB" value={storage} onChange={(e) => setStorage(e.target.value)} className={fieldClass} />
                </Field>
                <Field label="Badge" htmlFor="df-badge">
                  <input id="df-badge" type="text" placeholder="100% battery" value={badge} onChange={(e) => setBadge(e.target.value)} className={fieldClass} />
                </Field>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Field label="SIM type" htmlFor="df-sim">
                  <SimSelect id="df-sim" value={mainSim} onChange={setMainSim} />
                </Field>
                <div className="sm:col-span-2">
                  <Field label="Colour or note (optional)" htmlFor="df-sim-note">
                    <input id="df-sim-note" type="text" placeholder="Silver" value={mainNote} onChange={(e) => setMainNote(e.target.value)} className={fieldClass} />
                  </Field>
                </div>
              </div>
              <p className={`text-[13px] ${muted}`}>
                Choose eSIM only for phones with no physical SIM slot. They get their own card and appear under the Brand new eSIM or UK used eSIM filter.
              </p>
            </Section>

            <Section title="More storage options" note="Add one row for each storage size and SIM type you sell at its own price, for example 256GB Physical + eSIM and 256GB eSIM only. Switch a row off when that one is sold out.">
              {storageOptions.length > 0 && (
                <ul className="divide-y divide-[#D2D2D7]/70 dark:divide-[#424245] rounded-xl border border-[#D2D2D7] dark:border-[#424245]">
                  {storageOptions.map((opt, idx) => {
                    const { sim, note } = splitSim(opt.simType);
                    const inStock = opt.status !== 'out-of-stock';
                    const what = `${opt.storage}${opt.simType ? `, ${opt.simType}` : ''}`;
                    return (
                      <li
                        key={idx}
                        className="grid grid-cols-[4.5rem_1fr_auto] sm:grid-cols-[4.5rem_9.5rem_1fr_7.5rem_auto_auto] items-center gap-2 px-4 py-3 text-[15px]"
                      >
                        <span className={`font-semibold ${ink} ${inStock ? '' : 'line-through opacity-60'}`}>{opt.storage}</span>
                        <SimSelect
                          label={`SIM type for ${opt.storage}`}
                          value={sim}
                          onChange={(v) => handleUpdateStorageTier(idx, { simType: joinSim(v, note) })}
                        />
                        <input
                          aria-label={`Colour or note for ${opt.storage}`}
                          type="text"
                          placeholder="Colour or note"
                          value={note}
                          onChange={(e) => handleUpdateStorageTier(idx, { simType: joinSim(sim, e.target.value) })}
                          className={`${fieldClass} min-w-0`}
                        />
                        <input
                          aria-label={`Price for ${what}`}
                          type="text"
                          inputMode="numeric"
                          value={typeof opt.price === 'number' ? String(opt.price) : ''}
                          placeholder="TBD"
                          onChange={(e) => handleUpdateStorageTier(idx, { price: Number(e.target.value.replace(/[^0-9]/g, '')) || 'TBD' })}
                          className={`${fieldClass} tabular-nums`}
                        />
                        <span className="flex items-center gap-2">
                          <span className={`text-[13px] ${muted}`}>{inStock ? 'In stock' : 'Sold out'}</span>
                          <Switch
                            checked={inStock}
                            onChange={() => handleUpdateStorageTier(idx, { status: inStock ? 'out-of-stock' : 'available' })}
                            label={`${what} in stock`}
                          />
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveStorageTier(idx)}
                          aria-label={`Remove ${what}`}
                          className={`justify-self-end flex h-7 w-7 items-center justify-center rounded-full text-[#86868B] hover:bg-[#F5F5F7] dark:hover:bg-[#2C2C2E] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7] cursor-pointer ${focusRing}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
              <div className="grid grid-cols-2 sm:grid-cols-[6rem_9.5rem_1fr_7.5rem_auto] gap-2">
                <input aria-label="Storage" type="text" placeholder="512GB" value={newOptStorage} onChange={(e) => setNewOptStorage(e.target.value)} className={fieldClass} />
                <SimSelect label="SIM type for the new option" value={newOptSim} onChange={setNewOptSim} />
                <input aria-label="Colour or note for the new option" type="text" placeholder="Colour or note" value={newOptNote} onChange={(e) => setNewOptNote(e.target.value)} className={fieldClass} />
                <input aria-label="Price" type="text" inputMode="numeric" placeholder="Price (₦)" value={newOptPrice} onChange={(e) => setNewOptPrice(e.target.value)} className={`${fieldClass} tabular-nums`} />
                <button type="button" onClick={handleAddStorageTier} className={`${secondaryPill} col-span-2 sm:col-span-1 h-11`}>
                  Add
                </button>
              </div>
            </Section>

            <Section title="Photo">
              <div className="flex items-center gap-4">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl bg-[#F5F5F7] dark:bg-black">
                  {image ? (
                    <AppImage src={image} fallbackSrc={getProductFallbackImage(category, brand)} alt="Preview" fill sizes="96px" className={`object-cover ${photoPosition(image)}`} />
                  ) : (
                    <span className="flex h-full w-full items-center justify-center">
                      <ImageIcon className="h-7 w-7 text-[#C7C7CC]" />
                    </span>
                  )}
                </div>
                <div className="min-w-0 flex-1 space-y-2">
                  <input type="file" ref={fileInputRef} accept="image/*" onChange={handleImageFileUpload} className="hidden" />
                  <button type="button" onClick={() => fileInputRef.current?.click()} disabled={isUploadingImage} className={secondaryPill}>
                    <Upload className="h-4 w-4" />
                    {isUploadingImage ? 'Uploading…' : 'Upload photo'}
                  </button>
                  <input aria-label="Image URL" type="text" placeholder="Or paste a link, e.g. /images/…" value={image} onChange={(e) => setImage(e.target.value)} className={fieldClass} />
                </div>
              </div>
            </Section>

            <Section title="Details">
              <Field label="Description" htmlFor="df-desc">
                <textarea
                  id="df-desc"
                  rows={3}
                  placeholder="Condition notes, what's in the box, warranty…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className={`${fieldClass} h-auto py-2.5 leading-[1.45]`}
                />
              </Field>
              <Field label="Highlights" htmlFor="df-highlights">
                <textarea
                  id="df-highlights"
                  rows={3}
                  placeholder={'One per line\n100% battery health\nFace ID working'}
                  value={highlightsText}
                  onChange={(e) => setHighlightsText(e.target.value)}
                  className={`${fieldClass} h-auto py-2.5 leading-[1.45]`}
                />
              </Field>
            </Section>

            <Section title="Availability">
              <Field label="Stock" htmlFor="df-status">
                <select id="df-status" value={status} onChange={(e) => setStatus(e.target.value as ProductStatus)} className={`${fieldClass} cursor-pointer sm:max-w-[260px]`}>
                  <option value="available">In stock</option>
                  <option value="out-of-stock">Sold out</option>
                  <option value="coming-soon">Coming soon</option>
                </select>
              </Field>
              <div className="flex items-center justify-between gap-4">
                <span>
                  <span className={`block text-[15px] ${ink}`}>Feature on the homepage</span>
                  <span className={`block text-[14px] ${muted}`}>Shows it in the highlighted spots.</span>
                </span>
                <Switch checked={isFeatured} onChange={() => setIsFeatured((v) => !v)} label="Feature on the homepage" />
              </div>
            </Section>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 border-t border-[#D2D2D7]/70 dark:border-[#424245] px-6 sm:px-8 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            <button type="button" onClick={onClose} className={`${secondaryPill} h-10 px-5 text-[15px]`}>
              Cancel
            </button>
            <button type="submit" disabled={isSubmitting} className={primaryPill}>
              {isSubmitting ? 'Saving…' : editingProduct ? 'Save changes' : 'Add device'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
