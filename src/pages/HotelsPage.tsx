import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ExternalLink, Wifi, Info } from 'lucide-react';
import { districts, hotels } from '@/services/dataService';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { SafeImage } from '@/components/ui/SafeImage';

const TYPES = ['All', 'Hotel', 'Resort', 'Eco Resort', 'Cottage', 'Guest House'];

export const HotelsPage: React.FC = () => {
  const { localize } = useLanguage();
  const [searchParams] = useSearchParams();
  const [districtId, setDistrictId] = useState(searchParams.get('district') || 'all');
  const [typeFilter, setTypeFilter] = useState('All');

  useDocumentTitle('Hotels, Resorts & Eco Stays in Bangladesh');

  const filtered = useMemo(() => {
    return hotels.filter((h) => {
      if (districtId !== 'all' && h.districtId !== districtId) return false;
      if (typeFilter !== 'All' && h.type !== typeFilter) return false;
      return true;
    });
  }, [districtId, typeFilter]);

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Hotels & Stays' }]} />

      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          Hotels, Resorts &amp; Eco Stays
        </h1>
        <p className="text-charcoal/70 mt-2 max-w-2xl">
          Discover coastal resorts, tea-estate retreats, hill cottages, and city hotels across Bangladesh.
        </p>
      </div>

      <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 flex items-start gap-2.5 text-xs text-amber-900">
        <Info className="h-4 w-4 shrink-0 mt-0.5" />
        <span>
          <strong>Transparency Notice:</strong> Listings below are curated demo/directory guides with estimated price ranges. Live room availability is not fabricated—use external search/booking links to confirm live rates.
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={districtId}
          onChange={(e) => setDistrictId(e.target.value)}
          aria-label="Filter accommodations by district"
          className="rounded-xl border border-forest-200 bg-white px-3.5 py-2 text-sm outline-none"
        >
          <option value="all">All Districts</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {localize(d.name)}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-1.5 flex-wrap">
          {TYPES.map((tp) => (
            <button
              key={tp}
              type="button"
              onClick={() => setTypeFilter(tp)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                typeFilter === tp ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100 text-charcoal'
              }`}
            >
              {tp}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((hotel) => (
          <article
            key={hotel.id}
            className="rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden flex flex-col transition"
          >
            <div className="h-48 relative overflow-hidden">
              <SafeImage src={hotel.coverImage} alt={hotel.name} className="h-full w-full" />
              <span className="absolute top-3 left-3 rounded-full bg-forest-700 text-white px-3 py-1 text-xs font-bold">
                {hotel.type}
              </span>
            </div>
            <div className="p-5 flex-1 flex flex-col space-y-3">
              <div>
                <h2 className="font-display font-bold text-lg text-forest-700 leading-snug">
                  {hotel.name}
                </h2>
                <p className="text-xs font-semibold text-warmOrange-600 mt-0.5">
                  {hotel.priceRangeBdt || 'Verify live rate'}
                </p>
              </div>
              <p className="text-sm text-charcoal/75 flex-1">{hotel.description}</p>
              <div className="flex flex-wrap gap-1.5">
                {hotel.facilities.slice(0, 4).map((f) => (
                  <span
                    key={f}
                    className="inline-flex items-center gap-1 rounded-full bg-offwhite px-2.5 py-0.5 text-[11px] font-medium text-charcoal/80"
                  >
                    <Wifi className="h-3 w-3 text-forest-500" /> {f}
                  </span>
                ))}
              </div>
              <div className="pt-3 border-t border-forest-50 flex items-center justify-between gap-2">
                <VerificationBadge status={hotel.verificationStatus} />
                {hotel.externalBookingUrl && (
                  <a
                    href={hotel.externalBookingUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:text-warmOrange"
                  >
                    Check Live Rates <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

