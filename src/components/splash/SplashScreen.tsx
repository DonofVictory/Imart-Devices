'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface SplashScreenProps {
  onComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isRendered, setIsRendered] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const glowPulseRef = useRef<HTMLDivElement | null>(null);
  const cartEmblemRef = useRef<HTMLDivElement | null>(null);
  const brandContainerRef = useRef<HTMLDivElement | null>(null);
  const taglineRef = useRef<HTMLParagraphElement | null>(null);
  const lettersRef = useRef<(HTMLSpanElement | null)[]>([]);

  const titleString = 'iMart Devices';
  const letters = titleString.split('');

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          document.body.style.overflow = originalOverflow || '';
          setIsRendered(false);
          if (onComplete) onComplete();
        },
      });

      // 1. Initial State: Strict hiding of text, set cart emblem in absolute center
      gsap.set(containerRef.current, { opacity: 1, visibility: 'visible' });
      gsap.set(cartEmblemRef.current, { scale: 0.3, rotation: 0, opacity: 0, display: 'flex', visibility: 'visible' });
      gsap.set(glowPulseRef.current, { scale: 0.8, opacity: 0.3 });
      gsap.set(brandContainerRef.current, { opacity: 0, display: 'none', visibility: 'hidden' });
      gsap.set(lettersRef.current, { opacity: 0, y: 20, scale: 0.5, visibility: 'hidden' });
      gsap.set(taglineRef.current, { opacity: 0, y: 15, visibility: 'hidden' });

      // 2. Cart Emblem Emerges in the Center with Radiant Burgundy Glow
      tl.to(glowPulseRef.current, {
        scale: 1.3,
        opacity: 0.85,
        duration: 0.5,
        ease: 'power2.out',
      })
        .to(
          cartEmblemRef.current,
          {
            scale: 1,
            opacity: 1,
            duration: 0.4,
            ease: 'back.out(1.8)',
          },
          '-=0.4'
        )

        // 3. Cart 360-degree rotation & subtle scale
        .to(cartEmblemRef.current, {
          rotation: 360,
          scale: 1.25,
          duration: 0.75,
          ease: 'power2.inOut',
        })
        .to(
          glowPulseRef.current,
          {
            scale: 1.5,
            opacity: 1,
            duration: 0.75,
            ease: 'power2.inOut',
          },
          '<'
        )

        // 4. Cart Emblem completely scales up and disappears (0% opacity, display none)
        .to(cartEmblemRef.current, {
          scale: 2.2,
          opacity: 0,
          duration: 0.35,
          ease: 'power2.in',
        })
        .set(cartEmblemRef.current, { display: 'none', visibility: 'hidden' })

        // 5. Explicit pause to ensure the logo has COMPLETELY disappeared before text begins
        .to({}, { duration: 0.15 })

        // 6. Reveal Brand Container & Boot "iMart Devices" letter-by-letter in the Center
        .set(brandContainerRef.current, { display: 'flex', visibility: 'visible', opacity: 1 })
        .set(lettersRef.current, { visibility: 'visible' })
        .to(lettersRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.04,
          duration: 0.35,
          ease: 'back.out(2.4)',
        })

        // 7. Reveal "...gadgets you can trust..." right below in the center
        .set(taglineRef.current, { visibility: 'visible' })
        .to(
          taglineRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
          },
          '-=0.1'
        )

        // 8. Hold full centered branding so user sees the stylish presentation
        .to({}, { duration: 0.85 })

        // 9. Smooth exit dissolve into the website
        .to(containerRef.current, {
          opacity: 0,
          duration: 0.5,
          ease: 'power2.inOut',
        });
    }, containerRef);

    return () => {
      ctx.revert();
      document.body.style.overflow = originalOverflow || '';
    };
  }, [onComplete]);

  if (!isRendered) return null;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[99999] pointer-events-none flex items-center justify-center bg-[#6B0A27] overflow-hidden select-none"
      aria-label="Loading iMart Devices"
    >
      {/* Radiant Glowing Ambient Light in Burgundy */}
      <div
        ref={glowPulseRef}
        className="absolute w-[360px] h-[360px] sm:w-[540px] sm:h-[540px] rounded-full bg-gradient-to-tr from-[#991B42] via-[#C51D52] to-[#E11D48]/30 blur-[90px] pointer-events-none opacity-60"
      />

      {/* 1. Centered High-Quality Glossy Cart Emblem */}
      <div
        ref={cartEmblemRef}
        style={{ visibility: 'hidden' }}
        className="absolute flex items-center justify-center w-22 h-22 sm:w-26 sm:h-26 rounded-3xl bg-gradient-to-br from-[#9E133E] via-[#7A0C2E] to-[#4F061C] text-white shadow-[0_12px_45px_rgba(45,2,14,0.7)] border border-rose-400/40 p-5 overflow-hidden"
      >
        {/* Subtle glass reflection highlight */}
        <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/15 to-transparent pointer-events-none" />

        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-12 h-12 sm:w-14 sm:h-14 text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.4)]"
        >
          {/* Shopping Cart Body */}
          <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
          {/* Wheels */}
          <circle cx="10" cy="20.5" r="1.5" fill="currentColor" />
          <circle cx="18" cy="20.5" r="1.5" fill="currentColor" />
          {/* Internal speed lines */}
          <line x1="8.5" y1="9.5" x2="19.5" y2="9.5" strokeWidth="1.8" />
          <line x1="8.5" y1="13" x2="19.5" y2="13" strokeWidth="1.8" />
        </svg>
      </div>

      {/* 2. Centered Ultra-Stylish Typography Container (Completely hidden until logo has disappeared) */}
      <div
        ref={brandContainerRef}
        style={{ display: 'none', opacity: 0, visibility: 'hidden' }}
        className="absolute inset-0 flex flex-col items-center justify-center text-center px-6"
      >
        {/* "iMart Devices" Wordmark in Modern Stylish Font (Syne) */}
        <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tight flex items-baseline justify-center drop-shadow-[0_8px_30px_rgba(0,0,0,0.5)]">
          {letters.map((char, index) => {
            if (char === ' ') {
              return <span key={index} className="w-3 sm:w-4 md:w-5" />;
            }
            const isSecondWord = index >= 6; // 'Devices'
            return (
              <span
                key={index}
                ref={(el) => {
                  lettersRef.current[index] = el;
                }}
                style={{ opacity: 0, visibility: 'hidden' }}
                className={`inline-block font-display transform-gpu ${
                  isSecondWord
                    ? 'text-rose-200 font-bold tracking-normal drop-shadow-[0_0_20px_rgba(254,205,211,0.4)]'
                    : 'text-white font-extrabold tracking-tight drop-shadow-[0_0_25px_rgba(255,255,255,0.45)]'
                }`}
              >
                {char}
              </span>
            );
          })}
        </h1>

        {/* Tagline: "...gadgets you can trust..." */}
        <p
          ref={taglineRef}
          style={{ opacity: 0, visibility: 'hidden' }}
          className="font-display text-xs sm:text-sm md:text-base font-semibold text-rose-100/90 tracking-[0.28em] sm:tracking-[0.35em] uppercase mt-4 sm:mt-5 drop-shadow-[0_2px_12px_rgba(0,0,0,0.5)]"
        >
          ...gadgets you can trust...
        </p>
      </div>
    </div>
  );
};
