'use client';

import React, { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useSession } from '@/lib/auth-client';
import { Loader2 } from 'lucide-react';

export default function DashboardIndexPage() {
  const { data: session, isPending } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace('/unauthenticated?redirect=%2Fdashboard');
      return;
    }

    const role = (session.user as { role?: string }).role;
    router.replace(role === 'admin' ? '/dashboard/admin' : '/dashboard/customer');
  }, [isPending, router, session]);

  return (
    <div className="flex min-h-[calc(100vh-4.5rem)] items-center justify-center bg-[#faf9f8]">
      <div className="flex items-center gap-2 text-sm font-medium text-stone-600">
        <Loader2 className="h-5 w-5 animate-spin text-[#c56117]" />
        Opening your dashboard...
      </div>
    </div>
  );
}
