import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Calendar, Compass } from 'lucide-react';
import {
  categories,
  divisions,
  getAllPlaces,
  getCategoryById,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { TouristMap } from '@/components/maps/TouristMap';
import { SafeImage } from '@/components/ui/SafeImage';

export const CategoryPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { localize } = useLanguage();
  const customPlaces = useAppStore((s) => s.customPlaces);
  const allPlaces = useMemo(() => getAllPlaces(customPlaces), [customPlaces]);

  const category = getCategoryById(slug);
  const [divisionFilter, setDivisionFilter] = useState('all');

  useDocumentTitle(category ? `${category.name.en} in Bangladesh` : 'Category Explorer');

  const matchingPlaces = useMemo(() => {
    if (!category) return [];
    return allPlaces.filter((p) => {
      const catMatch = p.categoryId === category.id;
      const divMatch = divisionFilter === 'all' || p.divisionId === divisionFilter;
      return catMatch && divMatch;
    });
  }, [category, allPlaces, divisionFilter]);

  if (!category) {
    return (
      <div className="container mx-auto px-4 py-12 space-y-6">
        <h1 className="font-display font-bold text-3xl text-forest-700">Explore Categories</h1>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/category/${c.slug}`}
              className="rounded-2xl bg-white border border-forest-100 p-4 font-bold text-forest-700 hover:border-forest-500"
            >
              {localize(c.name)}
            </Link>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="pb-12">
      <section className="relative h-64 sm:h-80 overflow-hidden">
        <SafeImage src={category.coverImage} alt={localize(category.name)} className="h-full w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 container mx-auto px-4 pb-8 text-white">
          <div className="flex items-center gap-2 text-xs font-semibold text-warmOrange-200 mb-2">
            <span className="inline-flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> {category.recommendedSeason}</span>
            <span>•</span>
            <span className="inline-flex items-center gap-1"><Compass className="h-3.5 w-3.5" /> {category.difficulty}</span>
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl">
            {localize(category.name)} in Bangladesh
          </h1>
          <p className="text-white/85 mt-2 max-w-2xl text-sm sm:text-base">
            {localize(category.description)}
          </p>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8 space-y-8">
        <Breadcrumbs items={[{ label: 'Explore', to: '/explore' }, { label: localize(category.name) }]} />

        {/* Division Filter */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setDivisionFilter('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              divisionFilter === 'all' ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100'
            }`}
          >
            All Divisions
          </button>
          {divisions.map((div) => (
            <button
              key={div.id}
              type="button"
              onClick={() => setDivisionFilter(div.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                divisionFilter === div.id ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100'
              }`}
            >
              {localize(div.name)}
            </button>
          ))}
        </div>

        {matchingPlaces.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matchingPlaces.map((p) => (
                <DestinationCard key={p.id} place={p} />
              ))}
            </div>

            <section className="pt-4">
              <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
                {localize(category.name)} Map View
              </h2>
              <TouristMap
                center={matchingPlaces[0].coordinates}
                zoom={7}
                pins={matchingPlaces.map((p) => ({
                  id: p.id,
                  label: localize(p.name),
                  subtitle: p.districtId,
                  lat: p.coordinates.lat,
                  lng: p.coordinates.lng,
                  highlight: true,
                }))}
              />
            </section>
          </>
        ) : (
          <div className="rounded-3xl bg-white border border-forest-100 p-10 text-center space-y-3">
            <p className="font-bold text-lg text-forest-700">
              No places listed in this filter yet.
            </p>
            <p className="text-sm text-charcoal/70">
              Switch to "All Divisions" or browse all destinations across Bangladesh.
            </p>
            <Link to="/explore" className="inline-block rounded-xl bg-forest-700 text-white px-5 py-2.5 text-sm font-semibold">
              Explore All Destinations
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

