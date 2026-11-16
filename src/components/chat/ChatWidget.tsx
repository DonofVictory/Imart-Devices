'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useChat } from '@ai-sdk/react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUp, MessageCircle, RotateCcw, X } from 'lucide-react';
import { AppImage } from '../common/AppImage';
import { BrandCartIcon } from '../common/BrandLogo';
import { formatCurrency } from '../../utils/currencyFormatter';
import { getRecentlyViewedIds } from '../../utils/recentlyViewedUtils';
import { LEAD_USE_NOTICE, readSavedLead, saveLead } from '../../utils/swapLead';
import { swapLeadSchema } from '../../utils/validationSchemas';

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
      className="rounded-2xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-3.5 space-y-2.5"
    >
      <p className="text-sm font-medium text-slate-900 dark:text-white">Where should we send your quote?</p>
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
        className="w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-base sm:text-sm focus:outline-none focus:border-[#7A0C2E]"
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
        className="w-full rounded-lg border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 px-3 py-2 text-base sm:text-sm focus:outline-none focus:border-[#7A0C2E]"
      />
      {error && (
        <p role="alert" className="text-xs text-rose-700 dark:text-rose-300">
          {error}
        </p>
      )}
      <p className="text-[11px] leading-snug text-slate-500 dark:text-slate-400">{LEAD_USE_NOTICE}</p>
      <button
        type="submit"
        className="w-full rounded-lg bg-[#7A0C2E] hover:bg-[#8E1037] px-3 py-2 text-sm font-semibold text-white transition-colors cursor-pointer"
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
      <Link key={index} href={segment} onClick={onOpen} className="font-semibold underline">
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
    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1">
      {products.map((product) => (
        <Link
          key={product.id}
          href={product.url}
          onClick={onOpen}
          className="w-36 shrink-0 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-white/5 p-2 hover:border-rose-400 dark:hover:border-rose-500 transition-colors"
        >
          <div className="relative h-20 w-full mb-2">
            <AppImage src={product.image} alt={product.name} fill sizes="144px" className="object-contain" />
          </div>
          <p className="text-xs font-semibold leading-snug line-clamp-2">{product.name}</p>
          <p className="text-xs text-rose-700 dark:text-rose-400 font-bold mt-1">{displayPrice(product)}</p>
          {product.status !== 'available' && (
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
              {product.status === 'coming-soon' ? 'Coming soon' : 'Out of stock'}
            </p>
          )}
        </Link>
      ))}
    </div>
  );
}

export function ChatWidget({ initiallyOpen = false }: { initiallyOpen?: boolean }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(initiallyOpen);
  const [hasLead, setHasLead] = useState(false);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolling(true);

      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }

      scrollTimeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 1500);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setHasLead(readSavedLead() !== null);
  }, [isOpen]);
  const [input, setInput] = useState('');
  const [hasLoadedHistory, setHasLoadedHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const { messages, setMessages, sendMessage, regenerate, status, error, clearError } = useChat();
  const isBusy = status === 'submitted' || status === 'streaming';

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

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            type="button"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            onClick={() => setIsOpen(true)}
            aria-label="Ask iMart Assistant"
            className={`fixed bottom-5 right-5 z-40 flex h-14 items-center rounded-full bg-[#7A0C2E] text-white shadow-xl hover:bg-[#8E1037] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 mb-[env(safe-area-inset-bottom,0px)] transition-all duration-300 ease-out cursor-pointer group ${
              isScrolling ? 'pl-4 pr-5 gap-2.5' : 'w-14 justify-center'
            }`}
          >
            <MessageCircle className="h-6 w-6 shrink-0" />
            <span
              className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-out ${
                isScrolling ? 'max-w-[200px] opacity-100' : 'max-w-0 opacity-0'
              }`}
            >
              Ask iMart Assistant
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            role="dialog"
            aria-label="iMart chat assistant"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-x-3 bottom-3 sm:inset-x-auto sm:bottom-5 sm:right-5 z-[110] flex h-[60dvh] min-h-[420px] max-h-[calc(100dvh-24px)] sm:h-[72dvh] sm:max-h-[720px] sm:w-[400px] flex-col overflow-hidden rounded-3xl border border-slate-200 dark:border-white/10 bg-[#F6F5F3] dark:bg-[#0F0C18] text-slate-900 dark:text-slate-100 shadow-2xl"
          >
            <header className="flex items-center gap-3 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#15111F] px-4 py-2.5 sm:px-5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#7A0C2E] text-white">
                <BrandCartIcon className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-semibold leading-tight text-[#7A0C2E] dark:text-rose-300">
                  iMart Assistant
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ask about gadgets, prices or swaps
                </p>
              </div>
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={resetConversation}
                  aria-label="Start a new conversation"
                  title="New conversation"
                  className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </header>

            <div ref={scrollRef} aria-live="polite" className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-5 sm:px-5">
              {messages.length === 0 && (
                <div>
                  <p className="text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                    Hi! I can help you compare gadgets, find a device and estimate a swap. What are you looking for?
                  </p>
                  <p className="mt-5 text-xs font-medium tracking-[0.08em] text-slate-500 dark:text-slate-400">
                    Try asking
                  </p>
                  <div className="mt-2.5 flex flex-col items-start gap-2.5">
                    {STARTER_QUESTIONS.map((question) => (
                      <button
                        key={question}
                        type="button"
                        onClick={() => send(question)}
                        className="rounded-xl border border-[#7A0C2E]/70 dark:border-rose-400/50 bg-white dark:bg-white/5 px-3.5 py-2 text-left text-sm text-[#7A0C2E] dark:text-rose-300 transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        {question}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {messages.map((message) => (
                <div key={message.id} className="space-y-2">
                  {message.parts.map((part, index) => {
                    if (part.type === 'text') {
                      if (!part.text) return null;
                      return (
                        <div key={index} className={message.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                          <p
                            className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3.5 py-2.5 text-[15px] leading-relaxed ${message.role === 'user'
                              ? 'bg-[#7A0C2E] text-white'
                              : 'bg-white dark:bg-white/10 border border-slate-200 dark:border-white/5'
                              }`}
                          >
                            {message.role === 'assistant'
                              ? withStoreLinks(part.text, () => setIsOpen(false))
                              : part.text}
                          </p>
                        </div>
                      );
                    }

                    if (
                      (part.type === 'tool-searchProducts' || part.type === 'tool-getProductDetails') &&
                      part.state === 'output-available'
                    ) {
                      return (
                        <ProductCards
                          key={index}
                          products={productsFromToolOutput(part.output)}
                          onOpen={() => setIsOpen(false)}
                        />
                      );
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

              {status === 'submitted' && (
                <p className="text-xs text-slate-500 dark:text-slate-400" role="status">
                  Thinking…
                </p>
              )}

              {error && (
                <div role="alert" className="rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/30 p-3 text-sm">
                  <p>I couldn&apos;t answer that just now.</p>
                  <div className="mt-2 flex gap-3 text-xs font-semibold text-rose-800 dark:text-rose-300">
                    <button type="button" onClick={() => regenerate(requestOptions())} className="underline">
                      Try again
                    </button>
                    <Link href="/contact" onClick={() => setIsOpen(false)} className="underline">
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
              className="border-t border-slate-200 dark:border-white/10 bg-white dark:bg-[#15111F] px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-5"
            >
              <div className="flex items-center gap-2 rounded-2xl border border-slate-300 dark:border-white/15 bg-white dark:bg-white/5 py-1.5 pl-4 pr-1.5 focus-within:border-[#7A0C2E] dark:focus-within:border-rose-400">
                <input
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  maxLength={MAX_INPUT_CHARS}
                  placeholder="Type your message…"
                  aria-label="Message"
                  className="min-w-0 flex-1 bg-transparent py-2 text-base sm:text-[15px] placeholder:text-slate-400 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={isBusy || !input.trim()}
                  aria-label="Send message"
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#7A0C2E] text-white transition-colors hover:bg-[#8E1037] disabled:cursor-not-allowed disabled:hover:bg-[#7A0C2E]"
                >
                  <ArrowUp className="h-5 w-5" />
                </button>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                AI can make mistakes, so confirm prices with the store. Chats are processed by Google or Groq and may be reviewed, so don&apos;t share personal details in messages. Emails entered in the quote form go only to iMart.
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
}
