'use client';

import React, { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { ArrowRight, RefreshCw, ShoppingBag, ShieldCheck, BatteryCharging, Zap } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Button } from "../common/Button";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

interface HeroSectionProps {
  onExplore: () => void;
  onSwap: () => void;
}

const DYNAMIC_PHRASES = [
  "Get Your Swap Price",
  "Swap UK-Used Gadgets",
  "Get Instant Valuation",
];

export const HeroSection: React.FC<HeroSectionProps> = ({
  onExplore,
  onSwap,
}) => {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [currentText, setCurrentText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);

  const heroContainerRef = useRef<HTMLElement>(null);
  const heroCardRef = useRef<HTMLDivElement>(null);
  const badge1Ref = useRef<HTMLDivElement>(null);
  const badge2Ref = useRef<HTMLDivElement>(null);

  const isInView = useInView(heroContainerRef, { margin: "0px", amount: 0.1 });

  useEffect(() => {
    const ctx = gsap.context(() => {
      if (heroCardRef.current && heroContainerRef.current) {
        // Set 3D perspective
        gsap.set(heroCardRef.current, {
          transformPerspective: 1200,
          transformStyle: "preserve-3d",
        });

        // Scrubbed parallax & tilt as user scrolls past hero
        gsap.to(heroCardRef.current, {
          rotationY: 12,
          rotationX: -8,
          scale: 0.94,
          y: 40,
          ease: "none",
          scrollTrigger: {
            trigger: heroContainerRef.current,
            start: "top top",
            end: "bottom top",
            scrub: 1.2,
          },
        });

        // Floating floating badges with differential parallax
        if (badge1Ref.current) {
          gsap.to(badge1Ref.current, {
            y: -50,
            x: -20,
            rotation: -4,
            ease: "none",
            scrollTrigger: {
              trigger: heroContainerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1.5,
            },
          });
        }

        if (badge2Ref.current) {
          gsap.to(badge2Ref.current, {
            y: -70,
            x: 25,
            rotation: 6,
            ease: "none",
            scrollTrigger: {
              trigger: heroContainerRef.current,
              start: "top top",
              end: "bottom top",
              scrub: 1.8,
            },
          });
        }
      }
    }, heroContainerRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (!isInView) return;

    const fullPhrase = DYNAMIC_PHRASES[phraseIndex];

    let timer: ReturnType<typeof setTimeout>;

    if (!isDeleting && currentText === fullPhrase) {
      // Pause at full phrase
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, 2200);
    } else if (isDeleting && currentText === "") {
      // Move to next phrase with brief pause
      timer = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % DYNAMIC_PHRASES.length);
      }, 400);
    } else {
      // Typing or deleting next character
      const speed = isDeleting ? 45 : 85;
      timer = setTimeout(() => {
        const nextChar = isDeleting
          ? fullPhrase.substring(0, currentText.length - 1)
          : fullPhrase.substring(0, currentText.length + 1);
        setCurrentText(nextChar);
      }, speed);
    }

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, phraseIndex, isInView]);

  return (
    <section
      ref={heroContainerRef}
      id="hero"
      className="relative pt-32 pb-10 md:pt-40 md:pb-16 overflow-hidden"
    >
      {/* Background Ambient Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[280px] sm:w-[500px] max-w-full h-[240px] sm:h-[400px] bg-rose-800/10 dark:bg-rose-900/15 blur-2xl sm:blur-[100px] rounded-full pointer-events-none overflow-hidden" />

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Column: Hero Copy & Actions */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 flex flex-col gap-6 text-center lg:text-left"
          >
            {/* Pill Tag */}
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1, duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-rose-100/80 dark:bg-rose-950/60 border border-rose-200/80 dark:border-rose-950/60 text-rose-950 dark:text-rose-300 text-xs font-medium self-center lg:self-start"
            >
              <span className="animate-pulse">Computer Village Delivered to Your Screen</span>
            </motion.div>

            {/* Main Headline with Typewriter Animation */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-medium text-slate-900 dark:text-white leading-[1.2] tracking-tight font-heading min-h-[120px] sm:min-h-[135px] lg:min-h-[150px]">
              Window Shop or{" "}
              <span className="relative inline-block text-rose-900 dark:text-rose-400 font-semibold">
                {currentText}
                {/* Blinking Cursor */}
                <motion.span
                  animate={isInView ? { opacity: [1, 0, 1] } : { opacity: 0 }}
                  transition={isInView ? { repeat: Infinity, duration: 0.75, ease: "easeInOut" } : undefined}
                  className="inline-block w-[3px] h-[0.8em] bg-rose-900 dark:bg-rose-400 ml-1 rounded-full align-baseline"
                />
              </span>{" "}
              in Seconds
            </h1>

            {/* Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 my-1">
              {/* Option 1 */}
              <motion.div
                initial={{ opacity: 0, x: -25, y: 15 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2, ease: "easeOut" }}
                whileHover={{ y: -3 }}
                className="p-4 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-rose-100 dark:border-rose-900/50 backdrop-blur-md text-left flex items-start gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-rose-100 dark:bg-rose-950/80 text-rose-900 dark:text-rose-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <RefreshCw className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-rose-900 dark:text-rose-400 font-medium block">
                    Know what you want?
                  </span>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-normal leading-snug mt-0.5">
                    Get price + swap estimate instantly.
                  </p>
                </div>
              </motion.div>

              {/* Option 2 */}
              <motion.div
                initial={{ opacity: 0, x: -25, y: 15 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ duration: 0.5, delay: 0.32, ease: "easeOut" }}
                whileHover={{ y: -3 }}
                className="p-4 rounded-xl bg-white/70 dark:bg-slate-900/70 border border-rose-100 dark:border-rose-900/50 backdrop-blur-md text-left flex items-start gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-rose-100 dark:bg-rose-950/80 text-rose-900 dark:text-rose-400 flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-rose-900 dark:text-rose-400 font-medium block">
                    Just browsing?
                  </span>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 font-normal leading-snug mt-0.5">
                    Explore like you're in Computer Village — from your couch.
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Action Buttons - Equal width across all breakpoints */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.42, ease: "easeOut" }}
              className="flex flex-col sm:flex-row items-center gap-4 pt-1 justify-center lg:justify-start w-full"
            >
              <Button
                variant="primary"
                size="lg"
                leftIcon={<RefreshCw className="w-5 h-5" />}
                onClick={onSwap}
                className="w-full sm:w-56 md:w-60 justify-center font-medium"
              >
                Get Swap Estimate
              </Button>
              <Button
                variant="secondary"
                size="lg"
                rightIcon={<ArrowRight className="w-5 h-5" />}
                onClick={onExplore}
                className="w-full sm:w-56 md:w-60 justify-center font-medium"
              >
                Explore Catalog
              </Button>
            </motion.div>
          </motion.div>

          {/* Right Column: Hero Visual Graphic with 3D Depth & Floating Badges */}
          <motion.div
            initial={{ opacity: 0, x: 40, y: 15 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="hidden lg:flex lg:col-span-5 relative justify-center"
          >
            {/* Main Floating Image Container */}
            <div
              ref={heroCardRef}
              className="relative w-full max-w-md aspect-[4/5] rounded-2xl p-3 bg-slate-100/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 backdrop-blur-xl flex items-center justify-center overflow-visible group shadow-2xl"
            >
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-rose-900/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-rose-900/15 rounded-full blur-3xl pointer-events-none" />

              {/* Floating Badge 1: 100% Certified Battery */}
              <div
                ref={badge1Ref}
                className="absolute -top-4 -left-6 z-20 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-rose-200/80 dark:border-rose-900/70 shadow-lg backdrop-blur-md flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded-lg bg-emerald-100 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                  <BatteryCharging className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">Battery Health</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">85% – 100% Certified</span>
                </div>
              </div>

              {/* Floating Badge 2: Instant Swap & Valuation */}
              <div
                ref={badge2Ref}
                className="absolute -bottom-5 -right-6 z-20 px-3.5 py-2 rounded-xl bg-white/95 dark:bg-slate-900/95 border border-rose-200/80 dark:border-rose-900/70 shadow-lg backdrop-blur-md flex items-center gap-2"
              >
                <div className="w-7 h-7 rounded-lg bg-rose-900 text-white flex items-center justify-center">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block font-semibold">Warranty</span>
                  <span className="text-xs font-bold text-slate-900 dark:text-white">100% Genuine Device</span>
                </div>
              </div>

              <div className="relative w-full h-full rounded-xl overflow-hidden">
                <img
                  src="/images/hero_smartphones.png"
                  alt="iMart devices. Flagship Devices"
                  className="w-full h-full object-cover rounded-xl transform group-hover:scale-105 transition-transform duration-700"
                />
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

