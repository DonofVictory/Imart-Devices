'use client';

import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import { AppImage } from '../common/AppImage';
import type { HeroSlide } from '../../data/homeContent';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E]';

const arrowClass = `absolute top-1/2 -translate-y-1/2 flex h-10 w-10 md:h-14 md:w-14 items-center justify-center rounded-full bg-[#D2D2D7]/70 text-[#1D1D1F]/70 backdrop-blur transition hover:bg-[#D2D2D7] hover:text-[#1D1D1F] cursor-pointer ${focusRing}`;

/** Swipeable hero photos with arrows and dots. The panel stays light in dark mode to match the photos. */
export function HeroSlider({ slides, label }: { slides: HeroSlide[]; label: string }) {
  const track = useRef<HTMLUListElement | null>(null);
  const [index, setIndex] = useState(0);
  const reduceMotion = useReducedMotion();

  const goTo = (i: number) => {
    const el = track.current;
    if (!el) return;
    el.scrollTo({ left: i * el.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' });
  };

  const onScroll = () => {
    const el = track.current;
    if (el?.clientWidth) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };

  return (
    <div
      role="group"
      aria-roledescription="carousel"
      aria-label={label}
      className="relative mx-auto max-w-[1100px] aspect-[4/5] sm:aspect-[16/9] overflow-hidden rounded-[28px] bg-[#F6F5F8]"
    >
      <ul
        ref={track}
        onScroll={onScroll}
        className="flex h-full snap-x snap-mandatory overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {slides.map((slide, i) => (
          <li
            key={slide.src}
            aria-hidden={i !== index}
            className="relative h-full w-full shrink-0 snap-center snap-always"
          >
            <AppImage
              src={slide.src}
              alt={slide.alt}
              fill
              priority={i === 0}
              sizes="(max-width: 640px) 180vw, 1100px"
              className="object-cover"
            />
          </li>
        ))}
      </ul>

      {index > 0 && (
        <button type="button" onClick={() => goTo(index - 1)} aria-label="Previous photo" className={`${arrowClass} left-3 md:left-5`}>
          <ChevronLeft className="h-6 w-6 md:h-8 md:w-8" strokeWidth={2.5} />
        </button>
      )}
      {index < slides.length - 1 && (
        <button type="button" onClick={() => goTo(index + 1)} aria-label="Next photo" className={`${arrowClass} right-3 md:right-5`}>
          <ChevronRight className="h-6 w-6 md:h-8 md:w-8" strokeWidth={2.5} />
        </button>
      )}

      <div className="absolute inset-x-0 bottom-3 md:bottom-6 flex justify-center">
        <div className="flex rounded-full bg-[#F6F5F8]/80 px-1.5 backdrop-blur">
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => goTo(i)}
              aria-label={`Show photo ${i + 1} of ${slides.length}`}
              aria-current={i === index ? 'true' : undefined}
              className={`flex h-7 w-7 items-center justify-center rounded-full cursor-pointer ${focusRing}`}
            >
              <span className={`h-2.5 w-2.5 rounded-full transition-colors ${i === index ? 'bg-[#1D1D1F]' : 'bg-[#86868B]'}`} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
