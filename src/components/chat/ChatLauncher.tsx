'use client';

import React from 'react';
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
  return (
    <button
      type="button"
      onClick={onOpen}
      onPointerEnter={onPreload}
      onFocus={onPreload}
      onTouchStart={onPreload}
      aria-label="Open chat assistant"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#7A0C2E] text-white shadow-lg hover:bg-[#8E1037] focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400 focus-visible:ring-offset-2 mb-[env(safe-area-inset-bottom,0px)]"
    >
      <MessageCircle className="h-6 w-6" />
    </button>
  );
}
