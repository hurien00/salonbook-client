'use client';

import React, { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/navbar';
import Footer from '@/components/footer';
import { checkoutVerify, PaymentReceipt } from '@/lib/actions/payments';
import { formatPrice, formatDate } from '@/lib/utils';
import {
  CheckCircle2,
  Calendar,
  ShieldCheck,
  AlertCircle,
  ArrowRight,
  Loader2,
} from 'lucide-react';

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<PaymentReceipt | null>(null);
  const [pendingWebhook, setPendingWebhook] = useState(false);

  useEffect(() => {
    const verifyPayment = async () => {
      if (!sessionId) {
        setError('Missing Stripe Checkout session ID.');
        setLoading(false);
        return;
      }

      try {
        const res = await checkoutVerify(sessionId);
        if (res.success && res.receipt) {
          setReceipt(res.receipt);
          setPendingWebhook(Boolean(res.pending));
        } else if (res.success && res.data) {
          const customer =
            typeof res.data.customerId === 'object' ? res.data.customerId : null;
          const appointment =
            typeof res.data.appointmentId === 'object' ? res.data.appointmentId : null;
          const service =
            appointment && typeof appointment.serviceId === 'object'
              ? appointment.serviceId
              : null;

          setReceipt({
            sessionId,
            transactionId: res.data.stripeSessionId || sessionId,
            amount: res.data.amount || 0,
            currency: res.data.currency || 'bdt',
            paymentDate: res.data.createdAt,
            customerEmail: customer?.email,
            serviceName: service?.serviceName,
            appointmentDate: appointment?.appointmentDate,
            timeSlot: appointment?.timeSlot,
          });
        } else {
          setError(res.message || 'Payment verification failed');
        }
      } catch (err: any) {
        setError(err.message || 'Could not verify payment session');
      } finally {
        setLoading(false);
      }
    };

    verifyPayment();
  }, [sessionId]);

  if (loading) {
    return (
      <div className="max-w-xl w-full mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl p-10 border border-stone-200 shadow-sm text-center space-y-4">
          <Loader2 className="w-10 h-10 text-amber-700 animate-spin mx-auto" />
          <h2 className="font-serif text-xl font-bold text-stone-900">Verifying Payment Session</h2>
          <p className="text-sm text-stone-500">
            Confirming your Stripe checkout session and generating your verified receipt...
          </p>
        </div>
      </div>
    );
  }

  if (error || !receipt) {
    return (
      <div className="max-w-xl w-full mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl p-8 sm:p-10 border border-rose-200 shadow-sm text-center space-y-6">
          <div className="w-16 h-16 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
            <AlertCircle className="w-8 h-8" />
          </div>
          <div>
            <h1 className="font-serif text-2xl font-bold text-stone-900">Verification Incomplete</h1>
            <p className="mt-2 text-sm text-stone-600">
              {error || 'We could not confirm this Stripe session yet.'}
            </p>
          </div>
          <Link
            href="/dashboard/customer/appointments"
            className="inline-flex items-center justify-center space-x-2 py-3 px-6 rounded-xl bg-salon-900 text-white text-sm font-semibold"
          >
            <Calendar className="w-4 h-4" />
            <span>Check My Appointments</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-xl w-full mx-auto px-4 sm:px-6">
      <div className="bg-white rounded-3xl p-8 sm:p-10 border border-stone-200 shadow-sm text-center space-y-6">
        {/* Success Icon */}
        <div className="w-20 h-20 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div>
          <span className="inline-flex items-center rounded border border-emerald-500/40 bg-emerald-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-widest text-emerald-700 font-mono">
            Payment Verified
          </span>
          <h1 className="font-serif text-3xl font-bold text-stone-900 mt-3">
            Booking Payment Successful!
          </h1>
          <p className="mt-2 text-stone-600 text-sm leading-relaxed">
            Your payment of{' '}
            <strong className="text-stone-900">
              {formatPrice(receipt.amount)}
            </strong>{' '}
            was received by Stripe.{' '}
            {pendingWebhook
              ? 'We are finalizing your booking now. Your appointment will show as paid once the verified webhook is processed.'
              : 'Your salon appointment is now confirmed and paid.'}
          </p>
        </div>

        {/* Verified Session Box (Inspired by hireloop Session Verified Receipt) */}
        <div className="bg-stone-50 rounded-2xl p-5 border border-stone-200/90 text-left">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-stone-200">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span className="text-xs font-semibold text-stone-800 uppercase tracking-wider">
                Session Verified
              </span>
            </div>
            <code
              title={receipt.sessionId}
              className="max-w-[180px] truncate rounded bg-stone-200/80 px-2 py-1 font-mono text-[11px] text-stone-700 select-all"
            >
              {receipt.sessionId}
            </code>
          </div>

          <dl className="divide-y divide-stone-200/70 text-sm mt-1">
            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-xs text-stone-500 shrink-0">Transaction ID</dt>
              <dd>
                <code
                  title={receipt.transactionId}
                  className="block max-w-[220px] truncate rounded bg-stone-200/70 px-2 py-0.5 font-mono text-[11px] text-stone-700 select-all"
                >
                  {receipt.transactionId}
                </code>
              </dd>
            </div>

            {receipt.serviceName && (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-xs text-stone-500">Service</dt>
                <dd className="font-semibold text-stone-900 text-right truncate max-w-[240px]">
                  {receipt.serviceName}
                </dd>
              </div>
            )}

            {(receipt.appointmentDate || receipt.timeSlot) && (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-xs text-stone-500">Scheduled Slot</dt>
                <dd className="text-stone-800 text-xs font-medium text-right">
                  {receipt.appointmentDate} {receipt.timeSlot ? `• ${receipt.timeSlot}` : ''}
                </dd>
              </div>
            )}

            <div className="flex items-center justify-between gap-4 py-2.5">
              <dt className="text-xs text-stone-500">Amount Paid</dt>
              <dd className="font-bold text-emerald-700">
                {formatPrice(receipt.amount)}
              </dd>
            </div>

            {receipt.paymentDate && (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-xs text-stone-500">Payment Date</dt>
                <dd className="text-stone-800 text-xs">{formatDate(receipt.paymentDate)}</dd>
              </div>
            )}

            {receipt.customerEmail && (
              <div className="flex items-center justify-between gap-4 py-2.5">
                <dt className="text-xs text-stone-500">Receipt Email</dt>
                <dd className="text-stone-800 text-xs truncate max-w-[220px]">
                  {receipt.customerEmail}
                </dd>
              </div>
            )}
          </dl>
        </div>

        <div className="pt-2 flex flex-col sm:flex-row gap-3">
          <Link
            href="/dashboard/customer/appointments"
            className="flex-1 inline-flex items-center justify-center space-x-2 py-3 px-5 rounded-xl bg-salon-900 hover:bg-salon-800 text-white font-semibold text-sm shadow transition-all"
          >
            <Calendar className="w-4 h-4" />
            <span>Go to My Appointments</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center py-3 px-5 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold text-sm transition-all"
          >
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 bg-stone-50 py-16 flex items-center justify-center">
        <Suspense
          fallback={
            <div className="flex items-center space-x-2 text-stone-600">
              <Loader2 className="w-6 h-6 animate-spin text-amber-700" />
              <span className="text-sm">Loading receipt...</span>
            </div>
          }
        >
          <PaymentSuccessContent />
        </Suspense>
      </main>
      <Footer />
    </>
  );
}
