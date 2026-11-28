'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

interface ThemeToggleProps {
  /** "plain" is a bare icon button for the global nav bar. */
  variant?: 'pill' | 'plain';
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ variant = 'pill' }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className={variant === 'plain'
        ? "relative w-9 h-9 flex items-center justify-center rounded-full text-[#1D1D1F]/80 dark:text-[#F5F5F7]/80 hover:text-[#1D1D1F] dark:hover:text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF] cursor-pointer"
        : "relative p-2.5 rounded-full bg-rose-100/70 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 hover:bg-rose-200 dark:hover:bg-rose-900/80 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"}
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.2 }}
        className="flex items-center justify-center"
      >
        {variant === 'plain'
          ? (isDark ? <Sun className="w-[17px] h-[17px]" strokeWidth={1.75} /> : <Moon className="w-[17px] h-[17px]" strokeWidth={1.75} />)
          : (isDark ? <Sun className="w-5 h-5 text-rose-400" /> : <Moon className="w-5 h-5 text-rose-950" />)}
      </motion.div>
    </button>
  );
};
