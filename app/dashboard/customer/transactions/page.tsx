'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Appointment, Service, Transaction } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Loader2,
  ArrowRight,
  Calendar,
  ShieldCheck,
} from 'lucide-react';

const DEFAULT_SERVICE_IMG =
  'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=200&q=80';

function getAppointmentDetails(tx: Transaction) {
  const appointment =
    typeof tx.appointmentId === 'object' && tx.appointmentId !== null
      ? (tx.appointmentId as Appointment)
      : null;
  const service =
    appointment && typeof appointment.serviceId === 'object' && appointment.serviceId !== null
      ? (appointment.serviceId as Service)
      : null;

  return {
    serviceName: service?.serviceName || 'Salon Service',
    serviceImage: service?.image || DEFAULT_SERVICE_IMG,
    appointmentDate: appointment?.appointmentDate || '—',
    timeSlot: appointment?.timeSlot || '',
  };
}

export default function CustomerPaymentHistoryPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    const fetchTransactions = async () => {
      try {
        const res = (await api.get('/transactions/my')) as {
          success?: boolean;
          data?: Transaction[];
        };

        if (isMounted) {
          setTransactions(Array.isArray(res?.data) ? res.data : []);
        }
      } catch (err: unknown) {
        const message =
          err instanceof Error ? err.message : 'Failed to load your payment history';
        toast.error(message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void fetchTransactions();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Payment History
          </h1>
          <p className="mt-1 text-xs text-stone-500 sm:text-sm">
            Review Stripe payments recorded for your confirmed salon appointments.
          </p>
        </div>

        <Link
          href="/dashboard/customer/appointments"
          className="inline-flex items-center gap-2 self-start rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-semibold text-stone-700 transition-colors hover:bg-stone-50 sm:self-auto"
        >
          <Calendar className="h-3.5 w-3.5" />
          <span>My Appointments</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50 p-4 text-xs text-amber-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
        <p>
          Payment statuses are written only after a verified Stripe webhook event. You cannot manually
          change a payment record from this page.
        </p>
      </div>

      {loading ? (
        <div className="rounded-3xl border border-stone-200 bg-white p-12 text-center">
          <Loader2 className="mx-auto mb-3 h-8 w-8 animate-spin text-amber-700" />
          <p className="text-sm font-medium text-stone-600">Loading your payment history...</p>
        </div>
      ) : transactions.length === 0 ? (
        <div className="space-y-4 rounded-3xl border border-stone-200 bg-white p-12 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-700">
            <CreditCard className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-stone-800">No Payments Yet</h3>
          <p className="mx-auto max-w-sm text-sm text-stone-500">
            Once an appointment is confirmed and paid through Stripe, its transaction will appear
            here.
          </p>
          <Link
            href="/dashboard/customer/appointments"
            className="inline-flex items-center gap-2 rounded-xl bg-amber-600 px-5 py-2.5 text-xs font-semibold text-white shadow transition-all hover:bg-amber-500"
          >
            <span>View My Appointments</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200/90 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 font-mono text-[11px] uppercase tracking-wider text-stone-500">
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3">Appointment</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Stripe Session</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Payment Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {transactions.map((tx) => {
                  const details = getAppointmentDetails(tx);
                  const status = String(tx.status || 'paid').toLowerCase();
                  const isPaid = status === 'paid';

                  return (
                    <tr key={tx._id} className="transition-colors hover:bg-stone-50/70">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={details.serviceImage}
                            alt={details.serviceName}
                            className="h-10 w-10 shrink-0 rounded-lg border border-stone-200 object-cover"
                          />
                          <span className="font-semibold text-stone-900">
                            {details.serviceName}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 text-xs text-stone-600">
                        <p className="font-medium text-stone-800">{details.appointmentDate}</p>
                        {details.timeSlot && <p className="text-stone-500">{details.timeSlot}</p>}
                      </td>

                      <td className="px-4 py-3.5 font-serif font-bold text-stone-900">
                        {formatPrice(tx.amount)}
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className="inline-block max-w-[130px] truncate rounded-md bg-stone-100 px-2 py-1 font-mono text-[11px] text-stone-700"
                          title={tx.stripeSessionId}
                        >
                          {tx.stripeSessionId || '—'}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${
                            isPaid
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {isPaid ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5" />
                          )}
                          {status}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 text-right text-xs text-stone-500">
                        {formatDate(tx.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="border-t border-stone-100 px-4 py-3 text-right text-xs text-stone-500">
            Total paid:{' '}
            <span className="font-bold text-stone-900">
              {formatPrice(
                transactions
                  .filter((tx) => String(tx.status || 'paid').toLowerCase() === 'paid')
                  .reduce((sum, tx) => sum + Number(tx.amount || 0), 0),
              )}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
