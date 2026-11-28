import React from 'react';
import { AppImage } from '../common/AppImage';
import { STORE_INFO } from '../../data/homeContent';

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

export function VisitStore() {
  return (
    <section aria-labelledby="store-title" className="px-3 pb-3">
      <div className="mx-auto max-w-[1200px] grid md:grid-cols-2 gap-3">
        <div className="relative min-h-[420px] md:min-h-[560px] overflow-hidden bg-[#F5F5F7] dark:bg-[#1D1D1F]">
          <AppImage
            src={STORE_INFO.photo}
            alt="Shelves of boxed iPhones and speakers inside the iMart Devices store"
            fill
            sizes="(max-width: 768px) 100vw, 600px"
            className="object-cover"
          />
        </div>

        <div className="bg-[#F5F5F7] dark:bg-[#1D1D1F] px-8 py-14 md:px-14 flex flex-col justify-center">
          <h2
            id="store-title"
            className="text-[32px] md:text-[40px] font-semibold leading-[1.1] tracking-[-0.015em] text-[#1D1D1F] dark:text-[#F5F5F7]"
          >
            Visit us in Computer Village.
          </h2>
          <p className="mt-3 text-[17px] md:text-[19px] leading-snug text-[#1D1D1F] dark:text-[#F5F5F7] max-w-[26rem]">
            See the device before you pay, test it in your hand, and bring your old phone for a swap.
          </p>

          <dl className="mt-8 grid gap-5 text-[15px]">
            <div>
              <dt className="text-[#6E6E73] dark:text-[#86868B]">Address</dt>
              <dd className="mt-0.5 text-[#1D1D1F] dark:text-[#F5F5F7]">
                {STORE_INFO.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </dd>
            </div>
            <div>
              <dt className="text-[#6E6E73] dark:text-[#86868B]">Opening hours</dt>
              <dd className="mt-0.5 text-[#1D1D1F] dark:text-[#F5F5F7]">{STORE_INFO.hours}</dd>
            </div>
            <div>
              <dt className="text-[#6E6E73] dark:text-[#86868B]">Phone</dt>
              <dd className="mt-0.5">
                <a
                  href={`tel:${STORE_INFO.phone}`}
                  className={`tabular-nums text-[#7A0C2E] dark:text-[#FDA4AF] hover:underline rounded-sm ${focusRing}`}
                >
                  {STORE_INFO.phone}
                </a>
              </dd>
            </div>
          </dl>

          <div className="mt-9 flex flex-wrap gap-3">
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center rounded-full px-[22px] py-[11px] text-[17px] bg-[#7A0C2E] text-white hover:bg-[#5E0923] transition-colors ${focusRing}`}
            >
              Chat on WhatsApp
            </a>
            <a
              href={STORE_INFO.directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex items-center rounded-full px-[22px] py-[11px] text-[17px] border border-[#7A0C2E] text-[#7A0C2E] hover:bg-[#7A0C2E] hover:text-white dark:border-[#FDA4AF] dark:text-[#FDA4AF] dark:hover:bg-[#FDA4AF] dark:hover:text-black transition-colors ${focusRing}`}
            >
              Get directions
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
