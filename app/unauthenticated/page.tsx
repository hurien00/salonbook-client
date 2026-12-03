'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { LockKeyhole, LogIn, UserPlus, Home, Loader2 } from 'lucide-react';

function UnauthenticatedContent() {
  const searchParams = useSearchParams();
  const rawRedirect = searchParams.get('redirect');

  // Only allow internal paths to avoid open redirects.
  const redirectTo =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '';

  const signInHref = redirectTo ? `/signin?redirect=${encodeURIComponent(redirectTo)}` : '/signin';

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-[#faf9f8] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-[#c56117]">
          <LockKeyhole className="h-8 w-8" />
        </div>

        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-[#c56117]">
          401 &middot; Authentication Required
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#422719]">Please Sign In</h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          You need to be signed in to view this page. Sign in to your SalonBook account to continue,
          or create a new account if you do not have one yet.
        </p>

        <div className="mt-7 flex flex-col gap-2.5">
          <Link
            href={signInHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#422719] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#331d12]"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In</span>
          </Link>
          <Link
            href="/signup"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
          >
            <UserPlus className="h-4 w-4" />
            <span>Create an Account</span>
          </Link>
        </div>

        <Link
          href="/"
          className="mt-6 inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-stone-400 transition-colors hover:text-[#c56117]"
        >
          <Home className="h-3.5 w-3.5" />
          <span>Back to Home</span>
        </Link>
      </div>
    </div>
  );
}

export default function UnauthenticatedPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-[#faf9f8]">
          <Loader2 className="h-6 w-6 animate-spin text-[#c56117]" />
        </div>
      }
    >
      <UnauthenticatedContent />
    </Suspense>
  );
}
