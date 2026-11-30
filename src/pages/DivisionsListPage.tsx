import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { divisions } from '@/services/dataService';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SafeImage } from '@/components/ui/SafeImage';

export const DivisionsListPage: React.FC = () => {
  const { localize } = useLanguage();
  useDocumentTitle('All 8 Divisions of Bangladesh');

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'Divisions' }]} />
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          8 Divisions of Bangladesh
        </h1>
        <p className="text-charcoal/70 mt-2 max-w-2xl">
          Navigate Bangladesh geographically by its 8 administrative divisions to discover districts, upazilas, heritage sites, and regional cuisine.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {divisions.map((div) => (
          <Link
            key={div.id}
            to={`/division/${div.slug}`}
            className="group rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden grid grid-cols-1 sm:grid-cols-5 transition"
          >
            <div className="sm:col-span-2 h-48 sm:h-full relative overflow-hidden">
              <SafeImage
                src={div.coverImage}
                alt={localize(div.name)}
                className="h-full w-full group-hover:scale-105 transition-transform duration-500"
              />
              <span
                className="absolute top-3 left-3 rounded-full px-3 py-1 text-xs font-bold text-white"
                style={{ backgroundColor: div.color }}
              >
                {div.districtCount} Districts
              </span>
            </div>
            <div className="sm:col-span-3 p-6 flex flex-col justify-between">
              <div>
                <h2 className="font-display font-bold text-2xl text-forest-700 group-hover:text-forest-500 transition">
                  {localize(div.name)}
                </h2>
                <p className="text-xs text-charcoal/60 mb-2">{div.name.bn}</p>
                <p className="text-sm text-charcoal/75 line-clamp-3">
                  {localize(div.longDescription)}
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-forest-50 flex items-center justify-between text-xs">
                <span className="inline-flex items-center gap-1 text-forest-600 font-medium">
                  <MapPin className="h-3.5 w-3.5" /> {div.highlights.slice(0, 2).join(', ')}
                </span>
                <span className="font-bold text-forest-700 inline-flex items-center gap-1">
                  Explore <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

