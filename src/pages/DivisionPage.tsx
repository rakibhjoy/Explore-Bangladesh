import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { UtensilsCrossed, Calendar, MapPin } from 'lucide-react';
import {
  foods,
  getAllPlaces,
  getDistrictsByDivision,
  getDivisionById,
  hotels,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { BangladeshMap } from '@/components/maps/BangladeshMap';
import { DistrictCard } from '@/components/destinations/DistrictCard';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { SafeImage } from '@/components/ui/SafeImage';

export const DivisionPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { localize } = useLanguage();
  const customPlaces = useAppStore((s) => s.customPlaces);
  const division = getDivisionById(slug);

  useDocumentTitle(division ? `${division.name.en} Division Travel Guide` : 'Division Not Found');

  const divDistricts = useMemo(
    () => (division ? getDistrictsByDivision(division.id) : []),
    [division]
  );
  const divPlaces = useMemo(
    () => (division ? getAllPlaces(customPlaces).filter((p) => p.divisionId === division.id) : []),
    [division, customPlaces]
  );
  const divHotels = useMemo(
    () => (division ? hotels.filter((h) => h.divisionId === division.id) : []),
    [division]
  );
  const divFoods = useMemo(
    () => (division ? foods.filter((f) => f.divisionId === division.id) : []),
    [division]
  );

  if (!division) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-forest-700">Division not found</h1>
        <Link to="/divisions" className="mt-4 inline-block text-forest-600 font-semibold underline">
          View all 8 divisions
        </Link>
      </div>
    );
  }

  return (
    <div className="pb-10">
      {/* Division Hero */}
      <section className="relative h-72 sm:h-96 overflow-hidden">
        <SafeImage
          src={division.coverImage}
          alt={localize(division.name)}
          className="h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 container mx-auto px-4 pb-8 text-white">
          <span
            className="inline-block rounded-full px-3 py-1 text-xs font-bold mb-2"
            style={{ backgroundColor: division.color }}
          >
            {division.districtCount} Districts
          </span>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl">
            {localize(division.name)} Division
          </h1>
          <p className="text-white/85 mt-2 max-w-2xl text-sm sm:text-base">
            {localize(division.shortDescription)}
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8 space-y-12">
        <Breadcrumbs
          items={[
            { label: 'Divisions', to: '/divisions' },
            { label: localize(division.name) },
          ]}
        />

        {/* Intro & Quick Facts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-3">
            <h2 className="font-display font-bold text-2xl text-forest-700">
              About {localize(division.name)} Division
            </h2>
            <p className="text-charcoal/80 leading-relaxed">{localize(division.longDescription)}</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {division.highlights.map((h) => (
                <span
                  key={h}
                  className="inline-flex items-center gap-1 rounded-full bg-forest-50 text-forest-700 px-3 py-1 text-xs font-semibold"
                >
                  <MapPin className="h-3.5 w-3.5" /> {h}
                </span>
              ))}
            </div>
          </div>

          <div className="rounded-3xl bg-forest-700 text-white p-6 shadow-soft space-y-4">
            <h3 className="font-display font-bold text-lg">Regional Highlights</h3>
            <div className="text-sm space-y-2.5 text-white/85">
              <p className="flex items-start gap-2">
                <Calendar className="h-4 w-4 text-warmOrange mt-0.5 shrink-0" />
                <span><strong>Best Season:</strong> {division.bestSeason}</span>
              </p>
              <p className="flex items-start gap-2">
                <UtensilsCrossed className="h-4 w-4 text-warmOrange mt-0.5 shrink-0" />
                <span><strong>Famous Food:</strong> {division.famousFoods.join(', ')}</span>
              </p>
            </div>
            <Link
              to={`/travel-planner`}
              className="block text-center rounded-xl bg-warmOrange hover:bg-warmOrange-500 text-white font-bold py-2.5 text-sm transition"
            >
              Plan a {division.name.en} Trip
            </Link>
          </div>
        </div>

        {/* Division Interactive Map */}
        <section>
          <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
            {localize(division.name)} Interactive Map
          </h2>
          <BangladeshMap initialDivisionId={division.id} heightClass="h-[440px]" compact />
        </section>

        {/* All Districts in Division */}
        <section>
          <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
            All {divDistricts.length} Districts in {localize(division.name)}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {divDistricts.map((dist) => (
              <DistrictCard key={dist.id} district={dist} />
            ))}
          </div>
        </section>

        {/* Featured Tourist Attractions */}
        {divPlaces.length > 0 && (
          <section>
            <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
              Tourist Attractions in {localize(division.name)}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {divPlaces.map((p) => (
                <DestinationCard key={p.id} place={p} />
              ))}
            </div>
          </section>
        )}

        {/* Food & Hotels Preview */}
        {(divFoods.length > 0 || divHotels.length > 0) && (
          <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {divFoods.length > 0 && (
              <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-xl text-forest-700">Signature Cuisine</h3>
                  <Link to="/food" className="text-xs font-bold text-forest-600">All Foods →</Link>
                </div>
                <div className="space-y-3">
                  {divFoods.map((f) => (
                    <div key={f.id} className="flex items-center gap-3 p-2.5 rounded-2xl bg-offwhite">
                      <SafeImage src={f.image} alt={localize(f.name)} className="h-14 w-14 rounded-xl shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-forest-700">{localize(f.name)}</p>
                        <p className="text-xs text-charcoal/70 line-clamp-1">{f.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {divHotels.length > 0 && (
              <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display font-bold text-xl text-forest-700">Accommodations (Demo)</h3>
                  <Link to="/hotels" className="text-xs font-bold text-forest-600">All Stays →</Link>
                </div>
                <div className="space-y-3">
                  {divHotels.map((h) => (
                    <div key={h.id} className="flex items-center gap-3 p-2.5 rounded-2xl bg-offwhite">
                      <SafeImage src={h.coverImage} alt={h.name} className="h-14 w-14 rounded-xl shrink-0" />
                      <div>
                        <p className="font-bold text-sm text-forest-700">{h.name}</p>
                        <p className="text-xs text-charcoal/70">{h.type} • {h.priceRangeBdt}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

