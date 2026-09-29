'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface SplashScreenProps {
  onComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isRendered, setIsRendered] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const cartIconRef = useRef<HTMLDivElement | null>(null);
  const brandContainerRef = useRef<HTMLDivElement | null>(null);
  const titleWrapperRef = useRef<HTMLDivElement | null>(null);
  const taglineRef = useRef<HTMLDivElement | null>(null);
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

      // Initial States
      gsap.set(containerRef.current, { opacity: 1 });
      gsap.set(cartIconRef.current, { scale: 0.5, rotation: 0, opacity: 0 });
      gsap.set(brandContainerRef.current, { opacity: 0 });
      gsap.set(titleWrapperRef.current, { y: 0 });
      gsap.set(lettersRef.current, { opacity: 0, y: 20, scale: 0.6 });
      gsap.set(taglineRef.current, { opacity: 0, y: 15 });

      // 1. Cart Icon Emergence, 360° Rotation, Scale Up & Disappear
      tl.to(cartIconRef.current, {
        scale: 1,
        opacity: 1,
        duration: 0.35,
        ease: 'power2.out',
      })
        .to(cartIconRef.current, {
          rotation: 360,
          scale: 1.4,
          duration: 0.75,
          ease: 'power2.inOut',
        })
        .to(cartIconRef.current, {
          scale: 2.2,
          opacity: 0,
          duration: 0.3,
          ease: 'power2.in',
        });

      // 2. Display "iMart Devices" using letter-by-letter boot animation
      tl.set(brandContainerRef.current, { opacity: 1 })
        .to(lettersRef.current, {
          opacity: 1,
          y: 0,
          scale: 1,
          stagger: 0.035,
          duration: 0.3,
          ease: 'back.out(2)',
        })

        // Brief hold so full name is clearly seen
        .to({}, { duration: 0.25 })

        // 3. Translate "iMart Devices" to the top
        .to(titleWrapperRef.current, {
          y: -20,
          duration: 0.45,
          ease: 'power3.out',
        })

        // 4. "...gadgets you can trust..." comes onto the screen
        .to(
          taglineRef.current,
          {
            opacity: 1,
            y: 0,
            duration: 0.4,
            ease: 'power2.out',
          },
          '-=0.2'
        )

        // 5. Hold and smooth fade-out exit revealing website
        .to({}, { duration: 0.6 })
        .to(containerRef.current, {
          opacity: 0,
          duration: 0.45,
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
      className="fixed inset-0 z-[99999] pointer-events-none flex items-center justify-center bg-[#7A0C2E] overflow-hidden select-none"
      aria-label="Loading iMart Devices"
    >
      {/* 1. Shopping Cart Icon (Centered) */}
      <div
        ref={cartIconRef}
        className="absolute flex items-center justify-center text-white"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-20 h-20 sm:w-24 sm:h-24 text-white"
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

      {/* 2. Brand Name & Tagline Container */}
      <div
        ref={brandContainerRef}
        className="relative flex flex-col items-center justify-center text-center px-6"
      >
        {/* "iMart Devices" Wordmark */}
        <div ref={titleWrapperRef} className="flex items-center justify-center">
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-white tracking-tight flex items-baseline">
            {letters.map((char, index) => {
              if (char === ' ') {
                return <span key={index} className="w-2 sm:w-3" />;
              }
              const isSecondWord = index >= 6; // 'Devices'
              return (
                <span
                  key={index}
                  ref={(el) => {
                    lettersRef.current[index] = el;
                  }}
                  className={`inline-block ${
                    isSecondWord ? 'text-rose-200' : 'text-white'
                  }`}
                >
                  {char}
                </span>
              );
            })}
          </h1>
        </div>

        {/* Tagline: "...gadgets you can trust..." */}
        <p
          ref={taglineRef}
          className="text-xs sm:text-sm md:text-base font-light text-rose-100/90 italic tracking-wider mt-1"
        >
          ...gadgets you can trust...
        </p>
      </div>
    </div>
  );
};
