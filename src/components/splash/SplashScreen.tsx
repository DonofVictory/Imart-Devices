'use client';

import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Sparkles, ShieldCheck, Zap } from 'lucide-react';

interface SplashScreenProps {
  onComplete?: () => void;
  minDurationMs?: number;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  onComplete,
  minDurationMs = 2200,
}) => {
  const [isRendered, setIsRendered] = useState(true);
  const [progressPercent, setProgressPercent] = useState(0);
  const [statusText, setStatusText] = useState('Initializing Store...');

  const containerRef = useRef<HTMLDivElement | null>(null);
  const topCurtainRef = useRef<HTMLDivElement | null>(null);
  const bottomCurtainRef = useRef<HTMLDivElement | null>(null);
  const logoWrapperRef = useRef<HTMLDivElement | null>(null);
  const logoIconRef = useRef<HTMLDivElement | null>(null);
  const brandTextRef = useRef<HTMLDivElement | null>(null);
  const taglineRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);
  const glowRingRef = useRef<HTMLDivElement | null>(null);
  const counterObjRef = useRef<{ value: number }>({ value: 0 });

  useEffect(() => {
    // Lock scroll during splash animation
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

      // 1. Initial State
      gsap.set(logoWrapperRef.current, { scale: 0.7, opacity: 0 });
      gsap.set(logoIconRef.current, { scale: 0.5, rotation: -15, opacity: 0 });
      gsap.set(brandTextRef.current, { y: 25, opacity: 0 });
      gsap.set(taglineRef.current, { y: 15, opacity: 0 });
      gsap.set(badgeRef.current, { scale: 0.8, opacity: 0 });
      gsap.set(glowRingRef.current, { scale: 0.6, opacity: 0 });

      // 2. Entrance Sequence
      tl.to(glowRingRef.current, {
        scale: 1.2,
        opacity: 0.8,
        duration: 0.8,
        ease: 'power2.out',
      })
        .to(
          logoWrapperRef.current,
          {
            scale: 1,
            opacity: 1,
            duration: 0.6,
            ease: 'back.out(1.8)',
          },
          '-=0.5'
        )
        .to(
          logoIconRef.current,
          {
            scale: 1,
            rotation: 0,
            opacity: 1,
            duration: 0.5,
            ease: 'elastic.out(1, 0.6)',
          },
          '-=0.4'
        )
        .to(
          brandTextRef.current,
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            ease: 'power3.out',
          },
          '-=0.3'
        )
        .to(
          [taglineRef.current, badgeRef.current],
          {
            y: 0,
            scale: 1,
            opacity: 1,
            stagger: 0.1,
            duration: 0.4,
            ease: 'power2.out',
          },
          '-=0.2'
        );

      // 3. Progress Counter Animation (0 -> 100)
      tl.to(
        counterObjRef.current,
        {
          value: 100,
          duration: 1.4,
          ease: 'power2.inOut',
          onUpdate: () => {
            const val = Math.round(counterObjRef.current.value);
            setProgressPercent(val);
            if (val > 25 && val < 60) {
              setStatusText('Authenticating Flagship Inventory...');
            } else if (val >= 60 && val < 90) {
              setStatusText('Loading Best Trade-In Rates...');
            } else if (val >= 90) {
              setStatusText('Store Ready!');
            }
          },
        },
        '-=0.8'
      );

      // 4. Progress bar fill
      if (progressBarRef.current) {
        tl.to(
          progressBarRef.current,
          {
            width: '100%',
            duration: 1.4,
            ease: 'power2.inOut',
          },
          '<'
        );
      }

      // Small pause at 100% for impact
      tl.to({}, { duration: 0.25 });

      // 5. Cinematic Split Curtain & Logo Wipe Exit
      tl.to([logoWrapperRef.current, badgeRef.current, taglineRef.current], {
        scale: 1.05,
        opacity: 0,
        y: -20,
        duration: 0.45,
        ease: 'power3.in',
      })
        .to(
          topCurtainRef.current,
          {
            yPercent: -100,
            duration: 0.75,
            ease: 'power4.inOut',
          },
          '-=0.2'
        )
        .to(
          bottomCurtainRef.current,
          {
            yPercent: 100,
            duration: 0.75,
            ease: 'power4.inOut',
          },
          '<'
        )
        .to(
          containerRef.current,
          {
            opacity: 0,
            duration: 0.2,
            ease: 'power1.out',
          },
          '-=0.2'
        );
    }, containerRef);

    return () => {
      ctx.revert();
      document.body.style.overflow = originalOverflow || '';
    };
  }, [onComplete]);

  if (!isRendered) return null;

  const handleSkip = () => {
    setIsRendered(false);
    document.body.style.overflow = '';
    if (onComplete) onComplete();
  };

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-[99999] pointer-events-auto flex items-center justify-center overflow-hidden select-none"
      aria-label="Loading iMart Devices"
    >
      {/* Top Split Curtain Panel */}
      <div
        ref={topCurtainRef}
        className="absolute top-0 left-0 right-0 h-1/2 bg-[#06040A] border-b border-rose-950/40 z-10"
      />

      {/* Bottom Split Curtain Panel */}
      <div
        ref={bottomCurtainRef}
        className="absolute bottom-0 left-0 right-0 h-1/2 bg-[#06040A] border-t border-rose-950/40 z-10"
      />

      {/* Ambient Radial Mesh Lights */}
      <div className="absolute inset-0 z-20 pointer-events-none flex items-center justify-center">
        <div
          ref={glowRingRef}
          className="w-[480px] h-[480px] sm:w-[650px] sm:h-[650px] rounded-full bg-gradient-to-tr from-rose-900/30 via-rose-700/20 to-amber-600/10 blur-[90px] opacity-70"
        />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(122,12,46,0.15),transparent_70%)]" />
      </div>

      {/* Center Branding & Progress Content */}
      <div className="relative z-30 flex flex-col items-center justify-center text-center px-6 max-w-md w-full">
        {/* Top Quality Badge */}
        <div
          ref={badgeRef}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-950/80 border border-rose-800/60 text-rose-300 text-[11px] font-semibold tracking-wider uppercase mb-5 backdrop-blur-md shadow-lg shadow-rose-950/50"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          <span>Ikeja Computer Village • Authentic Flagships</span>
        </div>

        {/* Main Emblem & Wordmark Container */}
        <div ref={logoWrapperRef} className="flex flex-col items-center gap-4">
          {/* Glowing Animated Monogram Box */}
          <div
            ref={logoIconRef}
            className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-br from-[#8E1037] via-[#660A25] to-[#400516] flex items-center justify-center text-white shadow-2xl shadow-rose-900/60 border border-rose-500/40 p-4"
          >
            {/* Shimmer overlay highlight */}
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-transparent via-white/15 to-transparent opacity-60 pointer-events-none" />

            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="w-10 h-10 drop-shadow-md text-white"
            >
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
              <circle cx="10" cy="20.5" r="1.5" fill="currentColor" />
              <circle cx="18" cy="20.5" r="1.5" fill="currentColor" />
              <line x1="8.5" y1="9.5" x2="19.5" y2="9.5" strokeWidth="1.8" />
              <line x1="8.5" y1="13" x2="19.5" y2="13" strokeWidth="1.8" />
            </svg>

            {/* Micro Badge */}
            <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow-md border-2 border-[#06040A]">
              <ShieldCheck className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Typography */}
          <div ref={brandTextRef} className="space-y-1">
            <h1 className="text-3xl sm:text-4xl font-extrabold font-heading text-white tracking-tight flex items-baseline justify-center gap-1.5">
              <span>iMart</span>
              <span className="text-rose-400 font-bold">devices.</span>
            </h1>
          </div>
        </div>

        {/* Tagline */}
        <p
          ref={taglineRef}
          className="text-xs sm:text-sm font-light text-slate-400 italic tracking-wide mt-2"
        >
          ...gadgets you can trust...
        </p>

        {/* Loading Bar & Progress Counter */}
        <div className="w-full max-w-xs mt-8 space-y-2.5">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-rose-300 font-medium tracking-wide flex items-center gap-1.5">
              <Zap className="w-3 h-3 text-amber-400 animate-pulse" />
              {statusText}
            </span>
            <span className="text-white font-bold">{progressPercent}%</span>
          </div>

          {/* Glowing Track */}
          <div className="h-1.5 w-full bg-slate-900/90 rounded-full overflow-hidden border border-rose-950/60 p-[1px]">
            <div
              ref={progressBarRef}
              style={{ width: `${progressPercent}%` }}
              className="h-full rounded-full bg-gradient-to-r from-rose-700 via-rose-500 to-amber-400 shadow-[0_0_12px_rgba(244,63,94,0.7)] transition-all duration-75"
            />
          </div>
        </div>

        {/* Fast skip button */}
        <button
          onClick={handleSkip}
          className="mt-6 text-[11px] text-slate-500 hover:text-slate-300 tracking-wider uppercase transition-colors cursor-pointer"
        >
          Tap anywhere to enter &rarr;
        </button>
      </div>
    </div>
  );
};
