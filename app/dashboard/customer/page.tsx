'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { Appointment, CustomerStats, Service } from '@/types';
import { formatDate, formatPrice } from '@/lib/utils';
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  Sparkles,
  Scissors,
  AlertCircle,
  RefreshCw,
  CalendarClock,
  CreditCard,
} from 'lucide-react';

type OverviewAppointment = Appointment & {
  serviceName?: string;
  customerEmail?: string;
};

type StatsApiResponse = {
  success?: boolean;
  data?: Partial<CustomerStats>;
};

const INITIAL_STATS: CustomerStats = {
  total: 0,
  pending: 0,
  confirmed: 0,
  cancelled: 0,
};

// Avoid hammering the API when the tab is focused repeatedly in a short window.
const AUTO_REFRESH_COOLDOWN_MS = 10_000;

function normalizeStatus(value: unknown): string {
  return String(value || 'pending').trim().toLowerCase();
}

function calculateStatsFromAppointments(items: OverviewAppointment[]): CustomerStats {
  let pending = 0;
  let confirmed = 0;
  let cancelled = 0;

  for (const item of items) {
    const statusLower = normalizeStatus(item.status);
    if (statusLower === 'confirmed') confirmed += 1;
    else if (statusLower === 'cancelled') cancelled += 1;
    else pending += 1;
  }

  return {
    total: items.length,
    pending,
    confirmed,
    cancelled,
  };
}

function getServiceName(appointment: OverviewAppointment): string {
  if (
    typeof appointment.serviceId === 'object' &&
    appointment.serviceId !== null &&
    'serviceName' in appointment.serviceId
  ) {
    const serviceName = (appointment.serviceId as Service).serviceName;
    if (serviceName) return serviceName;
  }
  return appointment.serviceName || 'Salon service';
}

function getServicePrice(appointment: OverviewAppointment): number {
  if (appointment.servicePrice !== undefined && appointment.servicePrice !== null) {
    return Number(appointment.servicePrice);
  }
  if (typeof appointment.serviceId === 'object' && appointment.serviceId !== null) {
    return Number((appointment.serviceId as Service).price ?? 0);
  }
  return 0;
}

function statusBadgeClass(status: string): string {
  if (status === 'confirmed') return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
  if (status === 'cancelled') return 'bg-rose-50 text-rose-700 ring-rose-200';
  return 'bg-amber-50 text-amber-700 ring-amber-200';
}

export default function CustomerDashboardOverview() {
  const { user, isLoading: authLoading } = useAuth();

  const [stats, setStats] = useState<CustomerStats>(INITIAL_STATS);
  const [appointments, setAppointments] = useState<OverviewAppointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const lastFetchRef = useRef(0);

  const fetchOverview = useCallback(async (mode: 'initial' | 'refresh' = 'initial') => {
    lastFetchRef.current = Date.now();

    if (mode === 'initial') setLoading(true);
    else setRefreshing(true);

    setError(null);

    // Fetch the KPI stats and the appointment list together. Either one is
    // enough to render the overview, so a single failure does not blank the page.
    const [statsResult, listResult] = await Promise.allSettled([
      api.get('/appointments/stats/customer') as Promise<StatsApiResponse>,
      api.get('/appointments') as Promise<{ success?: boolean; data?: OverviewAppointment[] }>,
    ]);

    let nextStats: CustomerStats | null = null;
    let nextAppointments: OverviewAppointment[] | null = null;
    let failureMessage: string | null = null;

    if (listResult.status === 'fulfilled' && listResult.value?.success && Array.isArray(listResult.value.data)) {
      nextAppointments = listResult.value.data;
    }

    if (statsResult.status === 'fulfilled' && statsResult.value?.success && statsResult.value.data) {
      const raw = statsResult.value.data;
      nextStats = {
        total: Number(raw.total ?? 0),
        pending: Number(raw.pending ?? 0),
        confirmed: Number(raw.confirmed ?? 0),
        cancelled: Number(raw.cancelled ?? 0),
      };
    } else if (nextAppointments) {
      // Fallback: derive the counters from the appointment list.
      nextStats = calculateStatsFromAppointments(nextAppointments);
    }

    if (!nextStats) {
      const reason =
        statsResult.status === 'rejected'
          ? statsResult.reason
          : listResult.status === 'rejected'
            ? listResult.reason
            : null;
      failureMessage =
        reason instanceof Error ? reason.message : 'Failed to load your appointment overview';
    }

    setStats(nextStats ?? INITIAL_STATS);
    if (nextAppointments) setAppointments(nextAppointments);
    setError(failureMessage);
    if (nextStats) setLastUpdated(new Date());
    setLoading(false);
    setRefreshing(false);
  }, []);

  // Wait for the session to resolve so the first request carries auth.
  useEffect(() => {
    if (authLoading || !user?.id) return;

    let cancelled = false;
    const run = async () => {
      // Defer to the next microtask so the initial render is not interrupted.
      await Promise.resolve();
      if (cancelled) return;
      await fetchOverview('initial');
    };

    void run();
    return () => {
      cancelled = true;
    };
  }, [authLoading, user?.id, fetchOverview]);

  // Refresh silently when the visitor comes back to the tab.
  useEffect(() => {
    const maybeRefresh = () => {
      if (document.visibilityState !== 'visible') return;
      if (authLoading || !user?.id) return;
      if (Date.now() - lastFetchRef.current < AUTO_REFRESH_COOLDOWN_MS) return;
      void fetchOverview('refresh');
    };

    window.addEventListener('focus', maybeRefresh);
    document.addEventListener('visibilitychange', maybeRefresh);
    // Keep the counters fresh while the page stays open, without polling
    // aggressively when the tab is hidden.
    const intervalId = window.setInterval(maybeRefresh, 60_000);

    return () => {
      window.removeEventListener('focus', maybeRefresh);
      document.removeEventListener('visibilitychange', maybeRefresh);
      window.clearInterval(intervalId);
    };
  }, [authLoading, user?.id, fetchOverview]);

  const todayIso = new Date().toISOString().slice(0, 10);

  const nextAppointment = useMemo(() => {
    const upcoming = appointments
      .filter((item) => {
        const status = normalizeStatus(item.status);
        return status === 'pending' || status === 'confirmed';
      })
      .filter((item) => String(item.appointmentDate || '') >= todayIso)
      .sort((a, b) => {
        const byDate = String(a.appointmentDate).localeCompare(String(b.appointmentDate));
        return byDate !== 0 ? byDate : String(a.timeSlot).localeCompare(String(b.timeSlot));
      });

    return upcoming[0] ?? null;
  }, [appointments, todayIso]);

  const updatedLabel = lastUpdated
    ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : null;

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-salon-900 via-stone-900 to-amber-950 p-8 text-white shadow-md sm:p-10">
        <div className="relative z-10 max-w-xl space-y-3">
          <div className="inline-flex items-center space-x-2 rounded-full bg-amber-400/20 px-3.5 py-1 text-xs font-semibold text-amber-300">
            <Sparkles className="h-3.5 w-3.5" />
            <span>Customer Portal</span>
          </div>
          <h1 className="font-serif text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome back, {authLoading ? '...' : user?.name || 'Valued Guest'}!
          </h1>
          <p className="text-sm leading-relaxed text-stone-300">
            Manage your salon appointment requests, track confirmation statuses, and pay for your
            sessions seamlessly.
          </p>
          <div className="pt-2">
            <Link
              href="/services"
              className="inline-flex items-center space-x-2 rounded-xl bg-amber-500 px-5 py-2.5 text-xs font-bold text-stone-950 shadow transition-all hover:bg-amber-400"
            >
              <Scissors className="h-4 w-4" />
              <span>Book New Service</span>
            </Link>
          </div>
        </div>
      </div>

      {error && (
        <div className="flex flex-col gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
            <p>{error}</p>
          </div>
          <button
            type="button"
            onClick={() => void fetchOverview('refresh')}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 transition-colors hover:bg-rose-100"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Retry</span>
          </button>
        </div>
      )}

      {/* Dashboard Overview Cards */}
      <div>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-base font-bold uppercase tracking-wider text-stone-700">
            Appointment Overview
          </h2>

          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-stone-400">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              {updatedLabel ? `Live · updated ${updatedLabel}` : 'Live'}
            </span>
            <button
              type="button"
              onClick={() => void fetchOverview('refresh')}
              disabled={refreshing || loading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3 py-1.5 text-xs font-semibold text-stone-600 transition-colors hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {/* Total Appointments */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-stone-500">
                Total Requests
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-stone-900">
                {loading ? '...' : stats.total}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-stone-100 text-stone-700">
              <Calendar className="h-6 w-6" />
            </div>
          </div>

          {/* Pending Appointments */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-600">
                Pending Approval
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-stone-900">
                {loading ? '...' : stats.pending}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <Clock className="h-6 w-6" />
            </div>
          </div>

          {/* Confirmed Appointments */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">
                Confirmed
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-stone-900">
                {loading ? '...' : stats.confirmed}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
          </div>

          {/* Cancelled Appointments */}
          <div className="flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-600">
                Cancelled
              </p>
              <p className="mt-2 font-serif text-3xl font-bold text-stone-900">
                {loading ? '...' : stats.cancelled}
              </p>
            </div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <XCircle className="h-6 w-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Next Appointment */}
      <div className="rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 font-mono text-base font-bold uppercase tracking-wider text-stone-700">
            <CalendarClock className="h-4 w-4 text-[#c56117]" />
            <span>Next Appointment</span>
          </h2>
          <Link
            href="/dashboard/customer/appointments"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#c56117] hover:underline"
          >
            <span>View all</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {loading ? (
          <p className="text-sm text-stone-400">Loading your schedule...</p>
        ) : nextAppointment ? (
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1.5">
              <p className="font-serif text-lg font-bold text-stone-900">
                {getServiceName(nextAppointment)}
              </p>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-stone-500">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  {formatDate(nextAppointment.appointmentDate)}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5" />
                  {nextAppointment.timeSlot}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" />
                  <span className="capitalize">{normalizeStatus(nextAppointment.paymentStatus)}</span>
                </span>
                <span className="font-semibold text-stone-700">
                  {formatPrice(getServicePrice(nextAppointment))}
                </span>
              </div>
            </div>
            <span
              className={`inline-flex w-fit items-center rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ring-1 ${statusBadgeClass(
                normalizeStatus(nextAppointment.status),
              )}`}
            >
              {normalizeStatus(nextAppointment.status)}
            </span>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-stone-500">
              You have no upcoming appointments. Book a service to get started.
            </p>
            <Link
              href="/services"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#422719] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#331d12]"
            >
              <Scissors className="h-3.5 w-3.5" />
              <span>Book a service</span>
            </Link>
          </div>
        )}
      </div>

      {/* Quick Navigation Cards */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <Link
          href="/dashboard/customer/appointments"
          className="group flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md"
        >
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-bold text-stone-900 transition-colors group-hover:text-amber-800">
              Manage My Appointments
            </h3>
            <p className="text-xs text-stone-500">
              Check status, pay online with Stripe for confirmed sessions, or cancel pending
              requests.
            </p>
          </div>
          <ArrowRight className="ml-4 h-5 w-5 shrink-0 text-stone-400 transition-all group-hover:translate-x-1 group-hover:text-amber-800" />
        </Link>

        <Link
          href="/dashboard/customer/profile"
          className="group flex items-center justify-between rounded-2xl border border-stone-200/80 bg-white p-6 shadow-sm transition-all hover:shadow-md"
        >
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-bold text-stone-900 transition-colors group-hover:text-amber-800">
              My Profile Settings
            </h3>
            <p className="text-xs text-stone-500">
              Update personal details, profile avatar, and contact phone number.
            </p>
          </div>
          <ArrowRight className="ml-4 h-5 w-5 shrink-0 text-stone-400 transition-all group-hover:translate-x-1 group-hover:text-amber-800" />
        </Link>
      </div>
    </div>
  );
}
