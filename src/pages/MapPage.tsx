import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin } from 'lucide-react';
import { BangladeshMap } from '@/components/maps/BangladeshMap';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getDivisionById } from '@/services/dataService';
import type { District } from '@/types';

export const MapPage: React.FC = () => {
  const { localize } = useLanguage();
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null);

  useDocumentTitle('Interactive Bangladesh Map (64 Districts)');

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'Interactive Map' }]} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
            Interactive Bangladesh Map
          </h1>
          <p className="text-charcoal/70 mt-1.5 max-w-2xl">
            Explore all 8 divisions, 64 administrative district polygons, and verified tourist attractions. Click any district to inspect or open its complete travel guide.
          </p>
        </div>
        <Link
          to="/districts"
          className="text-sm font-bold text-forest-700 hover:text-warmOrange inline-flex items-center gap-1"
        >
          Browse All 64 Districts Directory <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={selectedDistrict ? 'lg:col-span-8' : 'lg:col-span-12'}>
          <BangladeshMap
            heightClass="h-[620px]"
            onSelectDistrict={(d) => setSelectedDistrict(d)}
          />
        </div>

        {selectedDistrict && (
          <aside className="lg:col-span-4 rounded-3xl bg-white border border-forest-100 shadow-card overflow-hidden">
            <img
              src={selectedDistrict.coverImage}
              alt={localize(selectedDistrict.name)}
              className="h-44 w-full object-cover"
            />
            <div className="p-5 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-forest-500">
                  {localize(getDivisionById(selectedDistrict.divisionId)?.name)} Division
                </p>
                <h2 className="font-display font-bold text-2xl text-forest-700">
                  {localize(selectedDistrict.name)}
                </h2>
                <p className="text-xs text-charcoal/60">{selectedDistrict.name.bn}</p>
              </div>
              <p className="text-sm text-charcoal/80 leading-relaxed">
                {localize(selectedDistrict.shortDescription)}
              </p>
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-charcoal/50 mb-1.5">
                  Famous Attractions
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedDistrict.famousAttractions.map((a) => (
                    <span
                      key={a}
                      className="inline-flex items-center gap-1 rounded-full bg-forest-50 text-forest-700 px-2.5 py-1 text-xs font-medium"
                    >
                      <MapPin className="h-3 w-3" /> {a}
                    </span>
                  ))}
                </div>
              </div>
              <div className="text-xs text-charcoal/70 space-y-1 pt-2 border-t border-forest-50">
                <p><strong>Best Time:</strong> {selectedDistrict.bestTimeToVisit}</p>
                <p><strong>From Dhaka:</strong> {selectedDistrict.transportFromDhaka}</p>
              </div>
              <div className="flex items-center gap-2 pt-2">
                <Link
                  to={`/district/${selectedDistrict.slug}`}
                  className="flex-1 text-center rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold py-2.5 text-sm transition"
                >
                  Open District Guide →
                </Link>
                <button
                  type="button"
                  onClick={() => setSelectedDistrict(null)}
                  className="px-3.5 py-2.5 rounded-xl border border-forest-200 text-xs font-semibold text-charcoal/70 hover:bg-offwhite"
                >
                  Close
                </button>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
};

