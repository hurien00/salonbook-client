'use client';

import React, { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Transaction, User, Appointment, Service } from '@/types';
import { formatPrice, formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import {
  CreditCard,
  CheckCircle2,
  XCircle,
  Loader2,
  ShieldCheck,
  Search,
} from 'lucide-react';

export default function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      const res = await api.get<{ success?: boolean; data?: Transaction[]; message?: string }>(
        '/transactions/admin/all',
      );
      if (res.success && Array.isArray(res.data)) {
        setTransactions(res.data);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const run = async () => {
      await Promise.resolve();
      await fetchTransactions();
    };
    void run();
  }, []);

  const filteredTransactions = transactions.filter((tx) => {
    const customer = tx.customerId as User;
    const custName = typeof customer === 'object' && customer?.name ? customer.name.toLowerCase() : '';
    const custEmail = typeof customer === 'object' && customer?.email ? customer.email.toLowerCase() : '';
    const sessionId = tx.stripeSessionId?.toLowerCase() || '';
    const q = search.toLowerCase();
    return custName.includes(q) || custEmail.includes(q) || sessionId.includes(q);
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
          Payment Transactions
        </h1>
        <p className="text-xs sm:text-sm text-stone-500 mt-1">
          Cryptographically verified Stripe checkout records and automated salon revenue audit trail.
        </p>
      </div>

      {/* Security Notice Banner (Page 16) */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs flex items-center space-x-3">
        <ShieldCheck className="w-5 h-5 text-amber-700 shrink-0" />
        <p>
          <strong>Security Guarantee:</strong> Payment records are immutable and verified exclusively via Stripe Webhook events. Transactions cannot be manually manipulated by administrators.
        </p>
      </div>

      {/* Search Input */}
      <div className="bg-white p-4 rounded-2xl border border-stone-200/80 shadow-sm">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
          <input
            type="text"
            placeholder="Search transactions by customer name, email, or Stripe Session ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-stone-300 focus:outline-none focus:ring-2 focus:ring-amber-600 text-sm text-stone-800 placeholder-stone-400"
          />
        </div>
      </div>

      {/* Transactions Table */}
      {loading ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200">
          <Loader2 className="w-8 h-8 text-amber-700 animate-spin mx-auto mb-3" />
          <p className="text-sm font-medium text-stone-600">Loading transactions...</p>
        </div>
      ) : filteredTransactions.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 space-y-3">
          <CreditCard className="w-8 h-8 text-stone-400 mx-auto" />
          <h3 className="text-base font-bold text-stone-800">No Transactions Found</h3>
          <p className="text-xs text-stone-500">No Stripe payment transactions match your query.</p>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-stone-200/90 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-200 text-[11px] font-mono uppercase tracking-wider text-stone-500">
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Related Service</th>
                  <th className="py-3 px-4">Appointment Date</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Currency</th>
                  <th className="py-3 px-4">Stripe Session ID</th>
                  <th className="py-3 px-4">Payment Status</th>
                  <th className="py-3 px-4 text-right">Transaction Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredTransactions.map((tx) => {
                  const customer = tx.customerId as User;
                  const appointment = tx.appointmentId as Appointment;
                  const service = typeof appointment === 'object' && appointment?.serviceId
                    ? (appointment.serviceId as Service)
                    : null;

                  const customerName = typeof customer === 'object' && customer?.name ? customer.name : 'Unknown';
                  const customerEmail = typeof customer === 'object' && customer?.email ? customer.email : '';
                  const serviceName = typeof service === 'object' && service?.serviceName ? service.serviceName : 'Salon Service';
                  const appDate = typeof appointment === 'object' && appointment?.appointmentDate ? appointment.appointmentDate : '—';

                  return (
                    <tr key={tx._id} className="hover:bg-stone-50/70 transition-colors">
                      {/* Customer */}
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-stone-900">{customerName}</p>
                        <p className="text-xs text-stone-500">{customerEmail}</p>
                      </td>

                      {/* Service */}
                      <td className="py-3.5 px-4 font-medium text-stone-800 max-w-[180px] truncate">
                        {serviceName}
                      </td>

                      {/* Appointment Date */}
                      <td className="py-3.5 px-4 text-xs text-stone-600 font-mono">
                        {appDate}
                      </td>

                      {/* Amount */}
                      <td className="py-3.5 px-4 font-serif font-bold text-stone-900">
                        {formatPrice(tx.amount)}
                      </td>

                      {/* Currency */}
                      <td className="py-3.5 px-4 text-xs font-semibold uppercase text-stone-700">
                        {tx.currency ? tx.currency.toUpperCase() : 'BDT'}
                      </td>

                      {/* Stripe Checkout Session ID */}
                      <td className="py-3.5 px-4">
                        <span
                          className="font-mono text-xs bg-stone-100 text-stone-700 px-2.5 py-1 rounded-md inline-block max-w-[140px] truncate"
                          title={tx.stripeSessionId}
                        >
                          {tx.stripeSessionId}
                        </span>
                      </td>

                      {/* Payment Status */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-semibold uppercase ${
                            tx.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-rose-100 text-rose-800'
                          }`}
                        >
                          {tx.status === 'paid' ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-600" />
                          )}
                          <span>{tx.status}</span>
                        </span>
                      </td>

                      {/* Transaction Date */}
                      <td className="py-3.5 px-4 text-right text-xs text-stone-500 font-mono">
                        {formatDate(tx.createdAt)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
