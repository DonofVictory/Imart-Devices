'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle } from 'lucide-react';

interface ChatLauncherProps {
  onOpen: () => void;
  onPreload: () => void;
}

/** How long the label stays out after scrolling stops. */
const COLLAPSE_DELAY_MS = 1200;

/**
 * Lightweight stand-in for the chat button. The full chat (AI SDK and its
 * dependencies) is only downloaded when someone shows intent to use it.
 *
 * The label slides out of a grid column that animates from 0fr to 1fr, so the
 * pill grows smoothly instead of jumping between a fixed circle and "auto" width.
 */
export function ChatLauncher({ onOpen, onPreload }: ChatLauncherProps) {
  const [isScrolling, setIsScrolling] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolling(true);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      timeoutRef.current = setTimeout(() => setIsScrolling(false), COLLAPSE_DELAY_MS);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const ease = 'ease-[cubic-bezier(0.32,0.72,0,1)]';

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={onPreload}
      onFocus={onPreload}
      onTouchStart={onPreload}
      aria-label="Ask iMart Assistant"
      data-expanded={isScrolling}
      className={`group fixed bottom-5 right-5 z-40 flex h-14 items-center rounded-full bg-[#7A0C2E] text-white shadow-[0_8px_24px_rgba(122,12,46,0.35)] hover:bg-[#8E1037] mb-[env(safe-area-inset-bottom,0px)] cursor-pointer transition-[background-color,box-shadow] duration-300 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]`}
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center">
        <MessageCircle
          className={`h-6 w-6 transition-transform duration-500 ${ease} group-data-[expanded=true]:-rotate-12 group-hover:-rotate-12 motion-reduce:transition-none`}
        />
      </span>
      <span
        className={`grid grid-cols-[0fr] transition-[grid-template-columns] duration-500 ${ease} group-data-[expanded=true]:grid-cols-[1fr] group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr] motion-reduce:transition-none`}
      >
        <span className="overflow-hidden">
          <span
            className={`block whitespace-nowrap pr-5 text-sm font-medium opacity-0 -translate-x-2 transition-[opacity,transform] duration-300 ${ease} group-data-[expanded=true]:opacity-100 group-data-[expanded=true]:translate-x-0 group-data-[expanded=true]:delay-100 group-hover:opacity-100 group-hover:translate-x-0 group-hover:delay-100 group-focus-visible:opacity-100 group-focus-visible:translate-x-0 motion-reduce:transition-none`}
          >
            Ask iMart Assistant
          </span>
        </span>
      </span>
    </button>
  );
}
