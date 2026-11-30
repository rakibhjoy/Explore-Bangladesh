import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { upazilas, getDistrictById } from '@/services/dataService';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SafeImage } from '@/components/ui/SafeImage';

export const UpazilasListPage: React.FC = () => {
  const { localize } = useLanguage();
  useDocumentTitle('Featured Tourism Upazilas of Bangladesh');

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'Upazilas' }]} />
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          Tourism Upazilas Explorer
        </h1>
        <p className="text-charcoal/70 mt-2 max-w-2xl">
          Dive deeper into Bangladesh's geographical hierarchy: Division → District → Upazila → Tourist Place.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {upazilas.map((u) => {
          const district = getDistrictById(u.districtId);
          return (
            <Link
              key={u.id}
              to={`/upazila/${u.slug}`}
              className="group rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden transition flex flex-col"
            >
              <div className="h-44 relative overflow-hidden">
                <SafeImage
                  src={u.coverImage}
                  alt={localize(u.name)}
                  className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-4 text-white">
                  <span className="text-[11px] uppercase tracking-wider text-warmOrange-200 font-semibold">
                    {district ? localize(district.name) : u.districtId} District
                  </span>
                  <h2 className="font-display font-bold text-xl">{localize(u.name)}</h2>
                </div>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <p className="text-sm text-charcoal/75 line-clamp-3 flex-1">
                  {localize(u.introduction)}
                </p>
                <div className="mt-4 pt-3 border-t border-forest-50 flex items-center justify-between text-xs font-bold text-forest-700">
                  <span className="inline-flex items-center gap-1 text-charcoal/60 font-normal">
                    <MapPin className="h-3.5 w-3.5 text-forest-500" />
                    {u.coordinates.lat.toFixed(2)}°N, {u.coordinates.lng.toFixed(2)}°E
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Explore <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

