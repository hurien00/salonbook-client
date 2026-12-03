import Link from 'next/link';
import { Scissors, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-[#faf9f8] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200/80 bg-white p-8 text-center shadow-sm">
        <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#422719]/10 text-[#c56117]">
          <Scissors className="h-7 w-7" />
        </div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#c56117]">404</p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#422719]">Page not found</h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          The page you are looking for might have been moved, renamed, or never existed.
        </p>
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#422719] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#331d12]"
          >
            <Home className="h-4 w-4" />
            Back home
          </Link>
          <Link
            href="/services"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
          >
            <Search className="h-4 w-4" />
            Browse services
          </Link>
        </div>
      </div>
    </div>
  );
}
