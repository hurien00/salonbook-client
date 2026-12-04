'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { api } from '@/lib/api';
import { Service } from '@/types';
import { formatPrice } from '@/lib/utils';
import { toast } from 'sonner';
import { Clock, Sparkles, ArrowRight, Loader2, AlertCircle, RefreshCw } from 'lucide-react';

const DEFAULT_SERVICE_IMAGE =
  'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80';

function getSafeImageSrc(src?: string): string {
  if (!src || typeof src !== 'string') return DEFAULT_SERVICE_IMAGE;
  const trimmed = src.trim();
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/')) {
    return trimmed;
  }
  return DEFAULT_SERVICE_IMAGE;
}

function getShortDescription(text: string | null | undefined, maxLength = 95): string {
  const clean = String(text || '').trim();
  if (clean.length <= maxLength) return clean;
  return `${clean.slice(0, maxLength).trimEnd()}...`;
}

export default function FeaturedServicesSection() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const loadFeaturedServices = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = (await api.get('/services')) as
          | { success?: boolean; data?: Service[] }
          | Service[];

        const rawList = Array.isArray(res)
          ? res
          : res && typeof res === 'object' && Array.isArray(res.data)
            ? res.data
            : [];

        const activeFromDb = rawList.filter(
          (item) => String(item.status || 'active').toLowerCase() === 'active',
        );

        if (isMounted) {
          setServices(activeFromDb.slice(0, 6));
        }
      } catch (err: unknown) {
        if (isMounted) {
          const message =
            err instanceof Error ? err.message : 'Failed to load featured services';
          setServices([]);
          setError(message);
          toast.error(message);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadFeaturedServices();
    return () => {
      isMounted = false;
    };
  }, [reloadKey]);

  return (
    <section className="bg-[#faf9f8] py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 rounded-full bg-amber-50 px-3.5 py-1 text-xs font-semibold text-[#c56117]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Featured Salon Services</span>
            </div>
            <h2 className="font-serif text-3xl font-bold text-[#422719] sm:text-4xl">
              Signature Treatments & Styling
            </h2>
            <p className="max-w-xl text-sm text-stone-600">
              Explore our active salon services crafted for everyday elegance and special occasions.
            </p>
          </div>

          <Link
            href="/services"
            className="inline-flex items-center space-x-2 self-start rounded-full border border-stone-300 bg-white px-5 py-2.5 text-xs font-semibold text-[#422719] transition-colors hover:border-[#c56117] hover:text-[#c56117] sm:self-auto"
          >
            <span>View All Services</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-3xl border border-stone-200 bg-white">
            <Loader2 className="h-8 w-8 animate-spin text-[#c56117]" />
            <p className="mt-3 text-sm text-stone-500">Loading featured services...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-3xl border border-rose-200 bg-white px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-rose-50 text-rose-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#422719]">
              Could Not Load Featured Services
            </h3>
            <p className="max-w-sm text-sm text-stone-500">{error}</p>
            <button
              type="button"
              onClick={() => setReloadKey((key) => key + 1)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#422719] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#331d12]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Try Again</span>
            </button>
          </div>
        ) : services.length === 0 ? (
          <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-3xl border border-stone-200 bg-white px-6 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-[#c56117]">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="font-serif text-lg font-bold text-[#422719]">No Services Available Yet</h3>
            <p className="max-w-sm text-sm text-stone-500">
              Our salon services will appear here as soon as they are added. Please check back soon.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {services.map((service) => {
              const detailsHref = `/services/${service._id}`;

              return (
                <article
                  key={service._id}
                  className="group flex flex-col overflow-hidden rounded-3xl border border-stone-200 bg-white shadow-2xs transition-all hover:-translate-y-0.5 hover:border-amber-300 hover:shadow-md"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    <img
                      src={getSafeImageSrc(service.image)}
                      alt={service.serviceName}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== DEFAULT_SERVICE_IMAGE) {
                          target.src = DEFAULT_SERVICE_IMAGE;
                        }
                      }}
                    />
                    <span className="absolute left-3.5 top-3.5 rounded-full bg-[#1f140f]/85 px-3 py-1 text-[11px] font-semibold text-amber-300 backdrop-blur-xs">
                      {service.category}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
                    <div className="space-y-2.5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-serif text-lg font-bold text-[#422719] line-clamp-1">
                          {service.serviceName}
                        </h3>
                        <span className="shrink-0 font-serif text-lg font-bold text-[#c56117]">
                          {formatPrice(service.price)}
                        </span>
                      </div>

                      <div className="flex items-center space-x-1.5 text-xs text-stone-500">
                        <Clock className="h-3.5 w-3.5 text-[#c56117]" />
                        <span>{service.duration} mins</span>
                      </div>

                      <p className="text-sm leading-relaxed text-stone-600 line-clamp-2">
                        {getShortDescription(service.description)}
                      </p>
                    </div>

                    <Link
                      href={detailsHref}
                      className="inline-flex w-full items-center justify-center space-x-2 rounded-xl bg-[#422719] px-4 py-3 text-xs font-semibold text-white transition-colors hover:bg-[#331d12]"
                    >
                      <span>View Details</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}