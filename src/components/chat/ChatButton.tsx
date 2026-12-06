'use client';

import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';

interface ChatButtonProps {
  onClick: () => void;
  /** Called on hover/focus/touch so the chat code can start downloading early. */
  onIntent?: () => void;
}

/** The reveal plays once per page load; after that the button stays as the "Ask us" pill. */
let hasRevealed = false;
const REVEAL_DELAY_MS = 700;

/**
 * The floating "Ask us" button. It appears as a circle, then the label slides
 * out once and stays. The label grows from a 0fr → 1fr grid column, so the pill
 * widens smoothly instead of jumping to "auto" width.
 */
export function ChatButton({ onClick, onIntent }: ChatButtonProps) {
  const [expanded, setExpanded] = useState(hasRevealed);

  useEffect(() => {
    if (hasRevealed) return;
    const t = setTimeout(() => {
      hasRevealed = true;
      setExpanded(true);
    }, REVEAL_DELAY_MS);
    return () => clearTimeout(t);
  }, []);

  const ease = 'ease-[cubic-bezier(0.32,0.72,0,1)]';

  return (
    <button
      type="button"
      onClick={onClick}
      onPointerEnter={onIntent}
      onFocus={onIntent}
      onTouchStart={onIntent}
      aria-label="Ask us a question"
      data-expanded={expanded}
      className="group apple-type fixed bottom-5 right-5 z-40 flex h-14 items-center rounded-full bg-[#7A0C2E] text-white shadow-[0_8px_24px_rgba(122,12,46,0.35)] hover:bg-[#5E0923] mb-[env(safe-area-inset-bottom,0px)] cursor-pointer transition-colors duration-300 focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]"
    >
      <span className="flex h-14 w-14 shrink-0 items-center justify-center">
        <MessageCircle className="h-6 w-6" />
      </span>
      <span
        className={`grid grid-cols-[0fr] transition-[grid-template-columns] duration-500 ${ease} group-data-[expanded=true]:grid-cols-[1fr] motion-reduce:transition-none`}
      >
        <span className="overflow-hidden">
          <span
            className={`block whitespace-nowrap pr-5 text-[15px] font-medium opacity-0 -translate-x-2 transition-[opacity,transform] duration-300 delay-100 ${ease} group-data-[expanded=true]:opacity-100 group-data-[expanded=true]:translate-x-0 motion-reduce:transition-none`}
          >
            Ask us
          </span>
        </span>
      </span>
    </button>
  );
}
