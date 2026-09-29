'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';

interface SplashScreenProps {
  onComplete?: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  const [isRendered, setIsRendered] = useState(true);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const glowRingRef = useRef<HTMLDivElement | null>(null);
  const iconBoxRef = useRef<HTMLDivElement | null>(null);
  const shimmerRef = useRef<HTMLDivElement | null>(null);
  const svgCartRef = useRef<SVGSVGElement | null>(null);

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

      // 1. Initial setup
      gsap.set(containerRef.current, { opacity: 1 });
      gsap.set(iconBoxRef.current, { scale: 0.6, opacity: 0 });
      gsap.set(glowRingRef.current, { scale: 0.5, opacity: 0 });
      gsap.set(shimmerRef.current, { xPercent: -150, opacity: 0 });
      gsap.set(svgCartRef.current, { scale: 0.85, opacity: 0 });

      // 2. Emergence: Smooth dramatic entrance from black void
      tl.to(glowRingRef.current, {
        scale: 1.2,
        opacity: 0.85,
        duration: 0.7,
        ease: 'power2.out',
      })
        .to(
          iconBoxRef.current,
          {
            scale: 1,
            opacity: 1,
            duration: 0.65,
            ease: 'back.out(1.5)',
          },
          '-=0.55'
        )
        .to(
          svgCartRef.current,
          {
            scale: 1,
            opacity: 1,
            duration: 0.45,
            ease: 'power2.out',
          },
          '-=0.4'
        );

      // 3. Netflix-style Heartbeat Pulse & Light Sweep
      tl.to(iconBoxRef.current, {
        scale: 1.08,
        duration: 0.35,
        ease: 'power1.inOut',
      })
        .to(glowRingRef.current, {
          scale: 1.5,
          opacity: 1,
          duration: 0.35,
          ease: 'power1.inOut',
        }, '<')
        .to(iconBoxRef.current, {
          scale: 1,
          duration: 0.35,
          ease: 'power1.inOut',
        })
        .to(
          shimmerRef.current,
          {
            xPercent: 150,
            opacity: 0.8,
            duration: 0.6,
            ease: 'power2.inOut',
          },
          '-=0.45'
        );

      // 4. Netflix Camera Push-In / Dramatic Zoom-Through Exit
      tl.to(iconBoxRef.current, {
        scale: 12,
        opacity: 0,
        filter: 'blur(16px)',
        duration: 0.65,
        ease: 'expo.in',
      })
        .to(
          glowRingRef.current,
          {
            scale: 4,
            opacity: 0,
            duration: 0.55,
            ease: 'expo.in',
          },
          '<'
        )
        .to(
          containerRef.current,
          {
            opacity: 0,
            duration: 0.35,
            ease: 'power2.out',
          },
          '-=0.25'
        );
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
      className="fixed inset-0 z-[99999] pointer-events-none flex items-center justify-center bg-[#050308] overflow-hidden select-none"
      aria-label="Loading iMart Devices"
    >
      {/* Ambient Pulsing Radial Wine Bloom */}
      <div
        ref={glowRingRef}
        className="absolute w-[360px] h-[360px] sm:w-[500px] sm:h-[500px] rounded-full bg-gradient-to-tr from-[#7A0C2E] via-[#BE123C]/50 to-rose-600/20 blur-[80px] pointer-events-none"
      />

      {/* Centered Brand Emblem (Netflix Style Minimalist Icon) */}
      <div
        ref={iconBoxRef}
        className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-gradient-to-br from-[#8E1037] via-[#7A0C2E] to-[#4A051A] flex items-center justify-center text-white shadow-[0_0_50px_rgba(122,12,46,0.6)] border border-rose-400/30 overflow-hidden"
      >
        {/* Cinematic Flare / Shimmer Beam */}
        <div
          ref={shimmerRef}
          className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/40 to-transparent -skew-x-12 pointer-events-none"
        />

        {/* Minimal Shopping Cart Icon */}
        <svg
          ref={svgCartRef}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="w-12 h-12 sm:w-14 sm:h-14 text-white drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)]"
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
    </div>
  );
};
