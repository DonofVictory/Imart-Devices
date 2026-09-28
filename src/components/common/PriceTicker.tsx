'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface PriceTickerProps {
  value?: number | string | null;
  className?: string;
  prefix?: string;
  suffix?: string;
}

export const PriceTicker: React.FC<PriceTickerProps> = ({
  value,
  className = '',
  prefix = '₦',
  suffix = '',
}) => {
  // Check if value is TBD, undefined, null, or non-numeric text
  const isStringVal = typeof value === 'string';
  const isTBD =
    value === undefined ||
    value === null ||
    (isStringVal && (value.trim().toUpperCase() === 'TBD' || value.trim().toLowerCase().includes('soon') || isNaN(Number(value.replace(/[^0-9.-]+/g, '')))));

  const parsedNumber = isTBD
    ? 0
    : typeof value === 'number'
      ? value
      : Number(String(value).replace(/[^0-9.-]+/g, '')) || 0;

  const containerRef = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef<number>(parsedNumber);
  const [displayValue, setDisplayValue] = useState<number>(parsedNumber);

  useEffect(() => {
    if (isTBD) return;
    if (prevValueRef.current === parsedNumber) return;

    const proxy = { val: prevValueRef.current };
    prevValueRef.current = parsedNumber;

    const ctx = gsap.context(() => {
      // 1. Ticker value tween
      gsap.to(proxy, {
        val: parsedNumber,
        duration: 0.75,
        ease: 'power3.out',
        onUpdate: () => {
          setDisplayValue(Math.round(proxy.val));
        },
      });

      // 2. Micro-bounce flip effect
      if (containerRef.current) {
        gsap.fromTo(
          containerRef.current,
          { scale: 1.06, color: '#F43F5E' },
          { scale: 1, color: 'inherit', duration: 0.6, ease: 'elastic.out(1.2, 0.4)' }
        );
      }
    }, containerRef);

    return () => ctx.revert();
  }, [parsedNumber, isTBD]);

  if (isTBD) {
    return (
      <span className={`inline-block text-rose-800 dark:text-rose-400 font-semibold tracking-wider ${className}`}>
        {typeof value === 'string' && value.trim() ? value : 'TBD'}
      </span>
    );
  }

  return (
    <span ref={containerRef} className={`inline-block transition-transform duration-100 ${className}`}>
      {prefix}
      {displayValue.toLocaleString()}
      {suffix}
    </span>
  );
};
