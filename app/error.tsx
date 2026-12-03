'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, Home, RotateCcw } from 'lucide-react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('Unhandled application error:', error);
  }, [error]);

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-[#faf9f8] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-rose-200/80 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <AlertTriangle className="h-7 w-7" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-[#422719]">Something went wrong</h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          We hit an unexpected error while loading this page. You can retry, or head back to the
          home page.
        </p>
        {error?.digest && (
          <p className="mt-3 font-mono text-[11px] text-stone-400">Reference: {error.digest}</p>
        )}
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#422719] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#331d12]"
          >
            <RotateCcw className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
          >
            <Home className="h-4 w-4" />
            Back home
          </Link>
        </div>
      </div>
    </div>
  );
}
