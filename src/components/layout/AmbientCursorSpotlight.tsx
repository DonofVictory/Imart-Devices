'use client';

import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';

export const AmbientCursorSpotlight: React.FC = () => {
  const spotlightRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Only run on non-touch devices
    if (typeof window === 'undefined' || window.matchMedia('(pointer: coarse)').matches) {
      return;
    }

    const spotlight = spotlightRef.current;
    if (!spotlight) return;

    // Smooth physics-based followers using gsap.quickTo
    const setX = gsap.quickTo(spotlight, 'x', { duration: 0.6, ease: 'power3.out' });
    const setY = gsap.quickTo(spotlight, 'y', { duration: 0.6, ease: 'power3.out' });
    const setOpacity = gsap.quickTo(spotlight, 'opacity', { duration: 0.3, ease: 'power2.out' });

    const handleMouseMove = (e: MouseEvent) => {
      setX(e.clientX - 250);
      setY(e.clientY - 250);
      setOpacity(0.18);
    };

    const handleMouseLeave = () => {
      setOpacity(0);
    };

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    document.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div
      ref={spotlightRef}
      className="pointer-events-none fixed top-0 left-0 w-[500px] h-[500px] rounded-full z-[30] opacity-0 blur-3xl hidden md:block transition-opacity"
      style={{
        background: 'radial-gradient(circle, rgba(153, 27, 61, 0.45) 0%, rgba(88, 28, 135, 0.2) 45%, transparent 70%)',
        willChange: 'transform, opacity',
      }}
      aria-hidden="true"
    />
  );
};
