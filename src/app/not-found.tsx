import Link from 'next/link';
import { ArrowLeft, Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 py-20 bg-slate-50 dark:bg-[#0B0914] text-slate-900 dark:text-slate-100">
      <div className="w-16 h-16 rounded-2xl bg-rose-900/20 border border-rose-800/40 text-rose-500 flex items-center justify-center text-2xl font-bold mb-6 font-mono">
        404
      </div>
      <h1 className="text-3xl sm:text-4xl font-extrabold font-heading mb-3">
        Page Not Found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mb-8 leading-relaxed">
        The gadget or page you are looking for might have been moved, renamed, or is temporarily unavailable.
      </p>
      <div className="flex items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-900 to-rose-700 hover:from-rose-800 hover:to-rose-600 text-white text-xs font-semibold shadow-lg shadow-rose-950/30 transition-all"
        >
          <Home className="w-4 h-4" />
          <span>Back to Store</span>
        </Link>
        <Link
          href="/#devices"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Browse Devices</span>
        </Link>
      </div>
    </div>
  );
}
