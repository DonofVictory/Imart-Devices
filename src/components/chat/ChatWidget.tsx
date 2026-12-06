'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp, RotateCcw, X } from 'lucide-react';
import { AppImage } from '../common/AppImage';
import { BrandCartIcon } from '../common/BrandLogo';
import { formatCurrency } from '../../utils/currencyFormatter';
import { getRecentlyViewedIds } from '../../utils/recentlyViewedUtils';
import { LEAD_USE_NOTICE, readSavedLead, saveLead } from '../../utils/swapLead';
import { swapLeadSchema } from '../../utils/validationSchemas';
import { ChatButton } from './ChatButton';

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

const fieldClass = `w-full h-11 rounded-xl border border-[#D2D2D7] dark:border-[#424245] bg-white dark:bg-black px-3.5 text-base sm:text-[15px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#86868B] ${focusRing}`;

/**
 * Collects the email for a swap estimate inside the chat. The address goes to
 * our server with the next request, not into the conversation, so the AI
 * provider never sees it.
 */
function ChatEmailForm({ onSubmitted }: { onSubmitted: () => void }) {
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const parsed = swapLeadSchema.safeParse({ email, phone });
        if (!parsed.success) {
          setError(parsed.error.issues[0]?.message ?? 'Check your details and try again.');
          return;
        }
        saveLead(parsed.data);
        onSubmitted();
      }}
      className="rounded-[20px] bg-[#F5F5F7] dark:bg-[#2C2C2E] p-4 space-y-3"
    >
      <p className="text-[15px] font-semibold">Where should we save your quote?</p>
      <input
        type="email"
        inputMode="email"
        autoComplete="email"
        aria-label="Email address"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError(null);
        }}
        className={fieldClass}
      />
      <input
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        aria-label="WhatsApp number (optional)"
        placeholder="WhatsApp number (optional)"
        value={phone}
        onChange={(e) => {
          setPhone(e.target.value);
          setError(null);
        }}
        className={fieldClass}
      />
      {error && (
        <p role="alert" className="text-sm text-[#B00020] dark:text-[#FF6B81]">
          {error}
        </p>
      )}
      <p className="text-xs leading-snug text-[#6E6E73] dark:text-[#86868B]">{LEAD_USE_NOTICE}</p>
      <button
        type="submit"
        className={`w-full rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] py-2.5 text-[15px] text-white transition-colors cursor-pointer ${focusRing}`}
      >
        Show my estimate
      </button>
    </form>
  );
}

const STORAGE_KEY = 'imart_chat_history';
const MAX_SAVED_MESSAGES = 30;
const MAX_INPUT_CHARS = 1000;

const STARTER_QUESTIONS = [
  'Which phone is best for photos?',
  'What can I get under ₦500,000?',
  'How much can I get for my old phone?',
];

interface CardProduct {
  id: string;
  name: string;
  status: string;
  condition: string | null;
  price: number | string | null;
  storageOptions: { price: number | string }[];
  image: string;
  url: string;
}

function displayPrice(product: CardProduct): string {
  const prices = [product.price, ...product.storageOptions.map((option) => option.price)]
    .filter((price): price is number => typeof price === 'number' && price > 0);
  if (prices.length === 0) return 'Price on request';
  const lowest = formatCurrency(Math.min(...prices));
  return product.storageOptions.length > 1 ? `From ${lowest}` : lowest;
}

function productsFromToolOutput(output: unknown): CardProduct[] {
  if (!output || typeof output !== 'object') return [];
  const data = output as { products?: CardProduct[]; product?: CardProduct };
  if (Array.isArray(data.products)) return data.products;
  return data.product ? [data.product] : [];
}

/** Turns the store paths the assistant mentions into links. */
function withStoreLinks(text: string, onOpen: () => void): React.ReactNode[] {
  return text.split(/(\/(?:swap|contact)\b)/g).map((segment, index) =>
    index % 2 === 1 ? (
      <Link key={index} href={segment} onClick={onOpen} className="text-[#7A0C2E] dark:text-[#FDA4AF] underline underline-offset-2">
        {segment === '/swap' ? 'swap page' : 'contact page'}
      </Link>
    ) : (
      segment
    )
  );
}

function ProductCards({ products, onOpen }: { products: CardProduct[]; onOpen: () => void }) {
  if (products.length === 0) return null;

  return (
    <div className="flex gap-2 overflow-x-auto scrollbar-none -mx-4 px-4 sm:-mx-5 sm:px-5 pb-1">
      {products.map((product) => (
        <Link
          key={product.id}
          href={product.url}
          onClick={onOpen}
          className={`group w-40 shrink-0 rounded-[18px] bg-[#F5F5F7] dark:bg-[#2C2C2E] p-2.5 ${focusRing}`}
        >
          <span className="relative block aspect-square w-full overflow-hidden rounded-xl bg-white dark:bg-black">
            <AppImage
              src={product.image}
              alt=""
              fill
              sizes="160px"
              className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </span>
          <span className="mt-2 block text-sm font-semibold leading-snug line-clamp-2">{product.name}</span>
          <span className="mt-0.5 block text-[13px] text-[#6E6E73] dark:text-[#86868B]">
            {product.status === 'available'
              ? displayPrice(product)
              : product.status === 'coming-soon'
                ? 'Coming soon'
                : 'Out of stock'}
          </span>
        </Link>
      ))}
    </div>
  );
}

/** Three dots that pulse in turn while the assistant is working. */
function TypingDots() {
  return (
    <div className="flex justify-start" role="status" aria-label="Thinking">
      <span className="inline-flex gap-1 rounded-[20px] bg-[#F5F5F7] dark:bg-[#2C2C2E] px-4 py-3.5">
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className="h-1.5 w-1.5 rounded-full bg-[#86868B] animate-pulse motion-reduce:animate-none"
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </span>
    </div>
  );
}

export function ChatWidget({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [hasLead, setHasLead] = useState(false);
  const [input, setInput] = useState('');
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const { messages, setMessages, sendMessage, regenerate, status, error, clearError } = useChat();
  const isBusy = status === 'submitted' || status === 'streaming';

  useEffect(() => {
    setHasLead(readSavedLead() !== null);
  }, [isOpen]);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) setMessages(JSON.parse(saved));
    } catch {
      // Unreadable history just means starting a fresh conversation.
    }
    setHasLoadedHistory(true);
  }, [setMessages]);

  useEffect(() => {
    if (!hasLoadedHistory || isBusy) return;
    try {
      if (messages.length === 0) localStorage.removeItem(STORAGE_KEY);
      else localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_SAVED_MESSAGES)));
    } catch {
      // Storage can be full or blocked. The chat still works without it.
    }
  }, [messages, isBusy, hasLoadedHistory]);

  // Follow the latest message, but keep the welcome screen scrolled to its top.
  useEffect(() => {
    if (!isOpen || !scrollRef.current) return;
    scrollRef.current.scrollTo({ top: messages.length > 0 ? scrollRef.current.scrollHeight : 0 });
  }, [messages, isOpen, status]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    // Desktop: put the cursor in the message field. Phones skip this so the keyboard doesn't jump up.
    if (window.matchMedia('(min-width: 640px)').matches) inputRef.current?.focus();
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  const requestOptions = () => ({
    body: {
      context: {
        pathname,
        recentlyViewedIds: getRecentlyViewedIds(),
        // Read fresh each time, so an email given on the swap page counts here too.
        lead: readSavedLead() ?? undefined,
      },
    },
  });

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isBusy) return;
    if (error) clearError();
    sendMessage({ text: trimmed }, requestOptions());
    setInput('');
  };

  const resetConversation = () => {
    if (error) clearError();
    setMessages([]);
  };

  const close = () => setIsOpen(false);
  const iconButton = `w-9 h-9 shrink-0 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] text-[#1D1D1F] dark:text-[#F5F5F7] flex items-center justify-center hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] cursor-pointer ${focusRing}`;

  return (
    <>
      {!isOpen && <ChatButton onClick={() => setIsOpen(true)} />}

      <AnimatePresence>
        {isOpen && (
          <>
            {/* Phones: dim the page behind the sheet; tapping it closes the chat. */}
            <motion.div
              key="chat-scrim"
              aria-hidden="true"
              onClick={close}
              className="sm:hidden fixed inset-0 z-[105] bg-black/35"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
            />
            <motion.section
              key="chat-panel"
              role="dialog"
              aria-label="Ask us"
              initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 32 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 32 }}
              transition={{ duration: 0.4, ease: [0.32, 0.72, 0, 1] }}
              className="apple-type fixed z-[110] flex flex-col overflow-hidden bg-white dark:bg-[#1D1D1F] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_24px_64px_rgba(0,0,0,0.18)]
                inset-x-0 bottom-0 h-[78dvh] max-h-[calc(100dvh-64px)] rounded-t-[28px]
                sm:inset-x-auto sm:bottom-5 sm:right-5 sm:w-[400px] sm:h-[72dvh] sm:max-h-[720px] sm:min-h-[480px] sm:rounded-[28px]"
            >
              {/* Grab handle on phones signals the sheet */}
              <span aria-hidden="true" className="sm:hidden mx-auto mt-2 h-1 w-9 rounded-full bg-[#D2D2D7] dark:bg-[#48484A]" />

              <header className="flex items-center gap-3 px-4 pt-3 pb-3 sm:px-5 sm:pt-5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A0C2E] text-white">
                  <BrandCartIcon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <h2 className="text-[17px] font-semibold leading-tight">Ask us</h2>
                  <p className="text-[13px] text-[#6E6E73] dark:text-[#86868B]">Phones, prices and swaps</p>
                </div>
                {messages.length > 0 && (
                  <button type="button" onClick={resetConversation} aria-label="Start a new conversation" title="New conversation" className={iconButton}>
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
                <button type="button" onClick={close} aria-label="Close chat" className={iconButton}>
                  <X className="h-4 w-4" />
                </button>
              </header>

              <div
                ref={scrollRef}
                aria-live="polite"
                className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 pt-2 pb-5 sm:px-5 border-t border-black/[0.06] dark:border-white/[0.08]"
              >
                {messages.length === 0 && (
                  <div className="pt-4">
                    <p className="text-[24px] font-semibold leading-tight tracking-[-0.015em]">How can we help?</p>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#6E6E73] dark:text-[#86868B]">
                      Compare phones, find one in your budget, or check what your old phone is worth.
                    </p>
                    <p className="mt-6 text-[13px] text-[#6E6E73] dark:text-[#86868B]">Try asking</p>
                    <div className="mt-2 flex flex-col items-start gap-2">
                      {STARTER_QUESTIONS.map((question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => send(question)}
                          className={`rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] px-4 py-2.5 text-left text-[15px] hover:bg-[#E8E8ED] dark:hover:bg-[#3A3A3C] transition-colors cursor-pointer ${focusRing}`}
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((message) => (
                  <div key={message.id} className="space-y-2 pt-1">
                    {message.parts.map((part, index) => {
                      if (part.type === 'text') {
                        if (!part.text) return null;
                        const mine = message.role === 'user';
                        return (
                          <div key={index} className={mine ? 'flex justify-end' : 'flex justify-start'}>
                            <p
                              className={`max-w-[85%] whitespace-pre-wrap break-words rounded-[20px] px-4 py-2.5 text-[15px] leading-relaxed ${
                                mine
                                  ? 'bg-[#7A0C2E] text-white rounded-br-md'
                                  : 'bg-[#F5F5F7] dark:bg-[#2C2C2E] rounded-bl-md'
                              }`}
                            >
                              {mine ? part.text : withStoreLinks(part.text, close)}
                            </p>
                          </div>
                        );
                      }

                      if (
                        (part.type === 'tool-searchProducts' || part.type === 'tool-getProductDetails') &&
                        part.state === 'output-available'
                      ) {
                        return <ProductCards key={index} products={productsFromToolOutput(part.output)} onOpen={close} />;
                      }

                      return null;
                    })}

                    {/* The swap tool asked for an email: show the form under the bot's
                        reply, on the latest message only, until an email is saved. */}
                    {message.id === messages.at(-1)?.id &&
                      !hasLead &&
                      !isBusy &&
                      message.parts.some(
                        (part) =>
                          part.type === 'tool-estimateSwap' &&
                          part.state === 'output-available' &&
                          (part.output as { needsEmail?: boolean } | undefined)?.needsEmail
                      ) && (
                        <ChatEmailForm
                          onSubmitted={() => {
                            setHasLead(true);
                            send("I've added my email. Please show my swap estimate.");
                          }}
                        />
                      )}
                  </div>
                ))}

                {status === 'submitted' && <TypingDots />}

                {error && (
                  <div role="alert" className="rounded-[20px] bg-[#F5F5F7] dark:bg-[#2C2C2E] p-4 text-[15px]">
                    <p>That answer didn&apos;t come through.</p>
                    <div className="mt-2 flex gap-4 text-sm">
                      <button
                        type="button"
                        onClick={() => regenerate(requestOptions())}
                        className={`text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline cursor-pointer rounded-sm ${focusRing}`}
                      >
                        Try again
                      </button>
                      <Link href="/contact" onClick={close} className={`text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline rounded-sm ${focusRing}`}>
                        Contact the store
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  send(input);
                }}
                className="border-t border-black/[0.06] dark:border-white/[0.08] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5 sm:pb-4"
              >
                <div className="flex items-center gap-2 rounded-full bg-[#F5F5F7] dark:bg-[#2C2C2E] py-1 pl-4 pr-1 focus-within:ring-2 focus-within:ring-[#7A0C2E] dark:focus-within:ring-[#FDA4AF]">
                  <input
                    ref={inputRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    maxLength={MAX_INPUT_CHARS}
                    placeholder="Ask about a phone or a swap"
                    aria-label="Message"
                    className="min-w-0 flex-1 bg-transparent py-2 text-base sm:text-[15px] placeholder:text-[#86868B] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={isBusy || !input.trim()}
                    aria-label="Send message"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7A0C2E] text-white transition-colors hover:bg-[#5E0923] disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-[#7A0C2E] cursor-pointer ${focusRing}`}
                  >
                    <ArrowUp className="h-[18px] w-[18px]" strokeWidth={2.25} />
                  </button>
                </div>
                <p className="mt-2 text-[11px] leading-snug text-[#86868B]">
                  AI can make mistakes, so confirm prices with the store. Chats are processed by Google or Groq and may be
                  reviewed, so don&apos;t share personal details in messages. Emails entered in the quote form go only to iMart.
                </p>
              </form>
            </motion.section>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
