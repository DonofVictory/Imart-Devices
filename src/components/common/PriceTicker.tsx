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
    (isStringVal &&
      (value.trim().toUpperCase() === 'TBD' ||
        value.trim().toLowerCase().includes('soon') ||
        isNaN(Number(value.replace(/[^0-9.-]+/g, '')))));

  const parsedNumber = isTBD
    ? 0
    : typeof value === 'number'
      ? value
      : Number(String(value).replace(/[^0-9.-]+/g, '')) || 0;

  const containerRef = useRef<HTMLSpanElement>(null);
  const prevValueRef = useRef<number | null>(null);
  const hasMountedRef = useRef(false);
  const [displayValue, setDisplayValue] = useState<number>(parsedNumber);

  useEffect(() => {
    if (isTBD) {
      prevValueRef.current = null;
      hasMountedRef.current = true;
      return;
    }

    // Show the first price as-is. Animating on mount made every card on a
    // page tween at once, which blocked page navigation for seconds.
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      prevValueRef.current = parsedNumber;
      return;
    }

    // Unchanged price (such as React re-running effects in development).
    if (prevValueRef.current === parsedNumber) return;

    // Determine start value for tween (if previous was TBD or null, start close or at 0)
    const startVal =
      prevValueRef.current !== null && prevValueRef.current > 0
        ? prevValueRef.current
        : parsedNumber > 1000
          ? Math.round(parsedNumber * 0.95)
          : parsedNumber;

    prevValueRef.current = parsedNumber;

    // Immediately ensure displayValue is at startVal
    setDisplayValue(startVal);

    const proxy = { val: startVal };

    const ctx = gsap.context(() => {
      gsap.to(proxy, {
        val: parsedNumber,
        duration: 0.6,
        ease: 'power3.out',
        onUpdate: () => {
          setDisplayValue(Math.round(proxy.val));
        },
      });

      if (containerRef.current) {
        gsap.fromTo(
          containerRef.current,
          { scale: 1.05, color: '#E11D48' },
          { scale: 1, color: 'inherit', duration: 0.5, ease: 'elastic.out(1.2, 0.4)' }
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

  // Safe fallback to ensure it NEVER shows 0 when parsedNumber > 0
  const renderedNumber = displayValue > 0 ? displayValue : parsedNumber;

  return (
    <span ref={containerRef} className={`inline-block transition-transform duration-100 ${className}`}>
      {prefix}
      {renderedNumber.toLocaleString()}
      {suffix}
    </span>
  );
};
