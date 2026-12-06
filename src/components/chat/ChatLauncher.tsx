'use client';

import React from 'react';
import { ChatButton } from './ChatButton';

interface ChatLauncherProps {
  onOpen: () => void;
  onPreload: () => void;
}

/**
 * Lightweight stand-in for the chat button. The full chat (AI SDK and its
 * dependencies) is only downloaded when someone shows intent to use it.
 */
export function ChatLauncher({ onOpen, onPreload }: ChatLauncherProps) {
  return <ChatButton onClick={onOpen} onIntent={onPreload} />;
}
