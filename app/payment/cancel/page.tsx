'use client';

import React from 'react';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { XCircle, ArrowLeft, RefreshCw } from 'lucide-react';

export default function PaymentCancelPage() {
  return (
    <>
      <Navbar />

      <main className="flex-1 bg-stone-50 py-16 flex items-center justify-center">
        <div className="max-w-md w-full mx-auto px-4 sm:px-6">
          <div className="bg-white rounded-3xl p-8 sm:p-10 border border-stone-200 shadow-sm text-center space-y-6">
            <div className="w-20 h-20 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <XCircle className="w-10 h-10" />
            </div>

            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-rose-600 font-mono">
                Checkout Incomplete
              </span>
              <h1 className="font-serif text-3xl font-bold text-stone-900 mt-2">
                Payment Cancelled
              </h1>
              <p className="mt-2 text-stone-600 text-sm leading-relaxed">
                You cancelled the Stripe checkout process or the transaction was interrupted. Your appointment remains reserved as confirmed, and you can pay whenever you are ready.
              </p>
            </div>

            <div className="pt-4 flex flex-col gap-3">
              <Link
                href="/dashboard/customer/appointments"
                className="w-full inline-flex items-center justify-center space-x-2 py-3.5 px-5 rounded-xl bg-salon-900 hover:bg-salon-800 text-white font-semibold text-sm shadow transition-all"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Return to My Appointments</span>
              </Link>
              <Link
                href="/services"
                className="w-full inline-flex items-center justify-center space-x-2 py-3 px-5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium text-sm transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Browse More Services</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
