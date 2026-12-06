import Link from 'next/link';

const focusRing =
  'focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7A0C2E] dark:focus-visible:outline-[#FDA4AF]';

/**
 * The site's "page not found" screen. Also shown by /admin when it is opened
 * without its access key, so the two must look identical.
 */
export function NotFoundView() {
  return (
    <div className="apple-type min-h-[80vh] flex flex-col items-center justify-center text-center px-4 py-24 bg-white dark:bg-black">
      <p className="text-[17px] font-semibold text-[#6E6E73] dark:text-[#86868B]">404</p>
      <h1 className="mt-2 text-[40px] sm:text-[56px] font-semibold leading-[1.07] tracking-[-0.02em] text-[#1D1D1F] dark:text-[#F5F5F7]">
        Page not found.
      </h1>
      <p className="mt-4 max-w-md text-[17px] sm:text-[19px] leading-[1.45] text-[#6E6E73] dark:text-[#86868B]">
        The page you&apos;re looking for may have moved, or never existed.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className={`inline-flex items-center rounded-full bg-[#7A0C2E] hover:bg-[#5E0923] px-6 py-3 text-[17px] text-white transition-colors ${focusRing}`}
        >
          Go to the store
        </Link>
        <Link
          href="/collections/iphone"
          className={`inline-flex items-center rounded-full border border-[#7A0C2E] dark:border-[#FDA4AF] px-6 py-3 text-[17px] text-[#7A0C2E] dark:text-[#FDA4AF] hover:bg-[#7A0C2E] hover:text-white dark:hover:bg-[#FDA4AF] dark:hover:text-black transition-colors ${focusRing}`}
        >
          Shop iPhone
        </Link>
      </div>
    </div>
  );
}
