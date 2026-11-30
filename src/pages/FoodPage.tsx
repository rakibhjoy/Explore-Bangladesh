import React, { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { MapPin, UtensilsCrossed } from 'lucide-react';
import { divisions, foods, getDistrictById } from '@/services/dataService';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SafeImage } from '@/components/ui/SafeImage';

export const FoodPage: React.FC = () => {
  const { localize } = useLanguage();
  const [searchParams] = useSearchParams();
  const [divisionId, setDivisionId] = useState('all');
  const [foodType, setFoodType] = useState('All');
  const initialDistrict = searchParams.get('district') || 'all';

  useDocumentTitle('Traditional Food & Regional Cuisine of Bangladesh');

  const filtered = useMemo(() => {
    return foods.filter((f) => {
      if (initialDistrict !== 'all' && divisionId === 'all' && f.districtId !== initialDistrict) return false;
      if (divisionId !== 'all' && f.divisionId !== divisionId) return false;
      if (foodType !== 'All' && f.type !== foodType) return false;
      return true;
    });
  }, [divisionId, foodType, initialDistrict]);

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Local Food & Cuisine' }]} />

      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          Regional Food &amp; Culinary Discovery
        </h1>
        <p className="text-charcoal/70 mt-2 max-w-2xl">
          Taste Bangladesh district by district—from Old Dhaka Kacchi Biryani and Chattogram Mezban to Sreemangal Seven Layer Tea, Bogura Doi, and Muktagacha Monda.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <select
          value={divisionId}
          onChange={(e) => setDivisionId(e.target.value)}
          aria-label="Filter food by division"
          className="rounded-xl border border-forest-200 bg-white px-3.5 py-2 text-sm outline-none"
        >
          <option value="all">All Divisions</option>
          {divisions.map((div) => (
            <option key={div.id} value={div.id}>
              {localize(div.name)}
            </option>
          ))}
        </select>

        {['All', 'Traditional', 'Sweet', 'Seafood', 'Beverage'].map((tp) => (
          <button
            key={tp}
            type="button"
            onClick={() => setFoodType(tp)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
              foodType === tp ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100'
            }`}
          >
            {tp}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((item) => {
          const dist = getDistrictById(item.districtId);
          return (
            <article
              key={item.id}
              className="rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden flex flex-col transition"
            >
              <div className="h-48 relative overflow-hidden">
                <SafeImage src={item.image} alt={localize(item.name)} className="h-full w-full" />
                <span className="absolute top-3 left-3 rounded-full bg-warmOrange text-white px-3 py-1 text-xs font-bold">
                  {item.type}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col space-y-2.5">
                <div>
                  <h2 className="font-display font-bold text-lg text-forest-700">
                    {localize(item.name)}
                  </h2>
                  <p className="text-xs text-charcoal/60">{item.name.bn} • {item.origin}</p>
                </div>
                <p className="text-sm text-charcoal/80 flex-1">{item.description}</p>
                <div className="rounded-2xl bg-offwhite p-3 text-xs space-y-1">
                  <p className="flex items-center gap-1 font-semibold text-forest-700">
                    <UtensilsCrossed className="h-3.5 w-3.5 text-warmOrange" /> Where to Try:
                  </p>
                  <p className="text-charcoal/75">{item.whereToTry}</p>
                  {item.priceRangeBdt && (
                    <p className="text-charcoal/60 pt-0.5">Est. Price: {item.priceRangeBdt}</p>
                  )}
                </div>
                {dist && (
                  <Link
                    to={`/district/${dist.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-forest-700 hover:text-warmOrange pt-1"
                  >
                    <MapPin className="h-3.5 w-3.5" /> Explore {localize(dist.name)} District →
                  </Link>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};

