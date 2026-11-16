'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MessageCircle } from 'lucide-react';

interface ChatLauncherProps {
  onOpen: () => void;
  onPreload: () => void;
}

/**
 * Lightweight stand-in for the chat button. The full chat (AI SDK and its
 * dependencies) is only downloaded when someone shows intent to use it.
 */
export function ChatLauncher({ onOpen, onPreload }: ChatLauncherProps) {
  const [isScrolling, setIsScrolling] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolling(true);

      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }

      // Hide the text 1.5 seconds after scrolling stops
      timeoutRef.current = setTimeout(() => {
        setIsScrolling(false);
      }, 500);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={onPreload}
      onFocus={onPreload}
      onTouchStart={onPreload}
      aria-label="Ask iMart Assistant"
      className={`fixed bottom-5 right-5 z-40 flex h-14 items-center rounded-full bg-[#7A0C2E] text-white shadow-xl hover:bg-[#8E1037] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 mb-[env(safe-area-inset-bottom,0px)] transition-all duration-300 ease-out cursor-pointer group ${isScrolling ? 'pl-4 pr-5 gap-2.5' : 'w-14 justify-center'
        }`}
    >
      <MessageCircle className="h-6 w-6 shrink-0" />
      <span
        className={`text-sm font-medium whitespace-nowrap overflow-hidden transition-all duration-300 ease-out ${isScrolling ? 'max-w-[200px] opacity-100' : 'max-w-0 opacity-0'
          }`}
      >
        Ask iMart Assistant
      </span>
    </button>
  );
}
