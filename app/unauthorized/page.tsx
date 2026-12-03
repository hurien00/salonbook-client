'use client';

import React from 'react';
import Link from 'next/link';
import { useSession } from '@/lib/auth-client';
import { ShieldX, Home, LayoutDashboard, LogIn } from 'lucide-react';

type SessionUser = {
  role?: string | null;
};

export default function UnauthorizedPage() {
  const { data: session } = useSession();
  const user = session?.user as SessionUser | undefined;
  const dashboardHref = user?.role === 'admin' ? '/dashboard/admin' : '/dashboard/customer';

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-[#faf9f8] px-4 py-16">
      <div className="w-full max-w-lg rounded-3xl border border-stone-200 bg-white p-8 text-center shadow-sm sm:p-10">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
          <ShieldX className="h-8 w-8" />
        </div>

        <p className="mt-5 font-mono text-xs font-bold uppercase tracking-widest text-rose-600">
          403 &middot; Access Denied
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#422719]">Unauthorized Access</h1>
        <p className="mt-3 text-sm leading-relaxed text-stone-600">
          You do not have permission to view this page. The admin area is restricted to
          administrator accounts only. If you believe this is a mistake, please sign in with an
          administrator account.
        </p>

        <div className="mt-7 flex flex-col gap-2.5">
          <Link
            href={dashboardHref}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#422719] px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#331d12]"
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Go to My Dashboard</span>
          </Link>
          <Link
            href="/"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-3 text-sm font-semibold text-stone-700 transition-colors hover:bg-stone-50"
          >
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>

        <p className="mt-6 flex items-center justify-center gap-1.5 text-xs text-stone-400">
          <LogIn className="h-3.5 w-3.5" />
          <span>Signed in with the wrong account?</span>
          <Link href="/signin" className="font-semibold text-[#c56117] hover:underline">
            Sign in again
          </Link>
        </p>
      </div>
    </div>
  );
}
