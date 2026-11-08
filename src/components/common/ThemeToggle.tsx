'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';

export const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      onClick={toggleTheme}
      aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      title={`Switch to ${isDark ? 'light' : 'dark'} mode`}
      className="relative p-2.5 rounded-full bg-rose-100/70 dark:bg-rose-950/60 text-rose-900 dark:text-rose-200 hover:bg-rose-200 dark:hover:bg-rose-900/80 transition-colors focus:outline-none focus:ring-2 focus:ring-rose-800 cursor-pointer"
    >
      <motion.div
        key={theme}
        initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
        animate={{ rotate: 0, opacity: 1, scale: 1 }}
        exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
        transition={{ duration: 0.2 }}
        className="flex items-center justify-center"
      >
        {isDark ? <Sun className="w-5 h-5 text-rose-400" /> : <Moon className="w-5 h-5 text-rose-950" />}
      </motion.div>
    </button>
  );
};
