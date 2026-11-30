import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Bus, Store, UtensilsCrossed, Compass, Building2 } from 'lucide-react';
import {
  getAllPlaces,
  getDistrictById,
  getDivisionById,
  getUpazilaById,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { TouristMap } from '@/components/maps/TouristMap';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { SafeImage } from '@/components/ui/SafeImage';

export const UpazilaPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { localize } = useLanguage();
  const customPlaces = useAppStore((s) => s.customPlaces);

  const upazila = getUpazilaById(slug);
  const district = upazila ? getDistrictById(upazila.districtId) : undefined;
  const division = upazila ? getDivisionById(upazila.divisionId) : undefined;

  useDocumentTitle(upazila ? `${upazila.name.en} Upazila Guide` : 'Upazila Not Found');

  const upazilaPlaces = useMemo(
    () =>
      upazila
        ? getAllPlaces(customPlaces).filter(
            (p) => p.upazilaId === upazila.id || p.districtId === upazila.districtId
          )
        : [],
    [upazila, customPlaces]
  );

  if (!upazila) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-forest-700">Upazila not found</h1>
        <Link to="/upazilas" className="mt-4 inline-block text-forest-600 font-semibold underline">
          Browse featured upazilas
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <section className="relative h-64 sm:h-80 overflow-hidden">
        <SafeImage src={upazila.coverImage} alt={localize(upazila.name)} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 container mx-auto px-4 pb-8 text-white">
          <p className="text-xs font-bold uppercase tracking-wider text-warmOrange-200">
            {district ? `${localize(district.name)} District` : ''}
          </p>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl mt-1">
            {localize(upazila.name)} Upazila
          </h1>
          <p className="text-white/80 text-sm mt-1">{upazila.name.bn}</p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8 space-y-10">
        <Breadcrumbs
          items={[
            { label: 'Divisions', to: '/divisions' },
            ...(division ? [{ label: localize(division.name), to: `/division/${division.slug}` }] : []),
            ...(district ? [{ label: localize(district.name), to: `/district/${district.slug}` }] : []),
            { label: `${localize(upazila.name)} Upazila` },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-4">
              <h2 className="font-display font-bold text-2xl text-forest-700">Overview &amp; Nature</h2>
              <p className="text-charcoal/80 leading-relaxed">{localize(upazila.introduction)}</p>
              <p className="text-sm text-charcoal/75">
                <strong>Nature &amp; Scenery:</strong> {upazila.natureAndScenery}
              </p>
            </div>

            <TouristMap
              center={upazila.coordinates}
              zoom={11}
              primaryLabel={`${upazila.name.en} Upazila, Bangladesh`}
              pins={[
                {
                  id: upazila.id,
                  label: `${localize(upazila.name)} Upazila`,
                  lat: upazila.coordinates.lat,
                  lng: upazila.coordinates.lng,
                  highlight: true,
                },
                ...upazilaPlaces.map((p) => ({
                  id: p.id,
                  label: localize(p.name),
                  subtitle: p.categoryId,
                  lat: p.coordinates.lat,
                  lng: p.coordinates.lng,
                })),
              ]}
            />

            <section>
              <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
                Attractions in &amp; around {localize(upazila.name)}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {upazilaPlaces.map((p) => (
                  <DestinationCard key={p.id} place={p} />
                ))}
              </div>
            </section>
          </div>

          <aside className="lg:col-span-4 space-y-5">
            <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-3">
              <h3 className="font-display font-bold text-base text-forest-700 inline-flex items-center gap-2">
                <Bus className="h-4 w-4 text-forest-500" /> Transport
              </h3>
              <p className="text-sm text-charcoal/80">{upazila.transportInfo}</p>
            </div>

            <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-3">
              <h3 className="font-display font-bold text-base text-forest-700 inline-flex items-center gap-2">
                <Building2 className="h-4 w-4 text-forest-500" /> Accommodation
              </h3>
              <p className="text-sm text-charcoal/80">{upazila.accommodationSummary}</p>
            </div>

            <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-3">
              <h3 className="font-display font-bold text-base text-forest-700 inline-flex items-center gap-2">
                <Store className="h-4 w-4 text-warmOrange" /> Local Markets &amp; Food
              </h3>
              <p className="text-xs font-bold uppercase text-charcoal/50">Markets</p>
              <div className="flex flex-wrap gap-1.5">
                {upazila.localMarkets.map((m) => (
                  <span key={m} className="rounded-full bg-offwhite px-2.5 py-1 text-xs font-medium">{m}</span>
                ))}
              </div>
              <p className="text-xs font-bold uppercase text-charcoal/50 pt-2 flex items-center gap-1">
                <UtensilsCrossed className="h-3.5 w-3.5" /> Famous Food
              </p>
              <div className="flex flex-wrap gap-1.5">
                {upazila.famousFood.map((f) => (
                  <span key={f} className="rounded-full bg-warmOrange-50 text-warmOrange-600 px-2.5 py-1 text-xs font-semibold">{f}</span>
                ))}
              </div>
            </div>

            <div className="rounded-3xl bg-forest-700 text-white p-5 shadow-soft space-y-2.5">
              <h3 className="font-display font-bold text-base inline-flex items-center gap-2">
                <Compass className="h-4 w-4 text-warmOrange" /> Local Travel Tips
              </h3>
              <ul className="space-y-2 text-xs text-white/85 list-disc pl-4">
                {upazila.travelTips.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

