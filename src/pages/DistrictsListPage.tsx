import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { districts, divisions } from '@/services/dataService';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DistrictCard } from '@/components/destinations/DistrictCard';

export const DistrictsListPage: React.FC = () => {
  const { localize } = useLanguage();
  const [query, setQuery] = useState('');
  const [divisionId, setDivisionId] = useState('all');

  useDocumentTitle('All 64 Districts of Bangladesh');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return districts.filter((d) => {
      if (divisionId !== 'all' && d.divisionId !== divisionId) return false;
      if (!q) return true;
      return (
        d.name.en.toLowerCase().includes(q) ||
        d.name.bn.includes(q) ||
        (d.name.hi && d.name.hi.includes(q)) ||
        d.famousAttractions.some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [query, divisionId]);

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'All 64 Districts' }]} />

      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          All 64 Districts of Bangladesh
        </h1>
        <p className="text-charcoal/70 mt-2 max-w-2xl">
          Every single district of Bangladesh with verified coordinates, regional food, transport from Dhaka, and local attractions.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-3 mb-7">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-charcoal/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search district in English, বাংলা, or हिन्दी..."
            className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-forest-200 bg-white text-sm outline-none"
          />
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setDivisionId('all')}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
              divisionId === 'all' ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100 text-charcoal'
            }`}
          >
            All (64)
          </button>
          {divisions.map((div) => (
            <button
              key={div.id}
              type="button"
              onClick={() => setDivisionId(div.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                divisionId === div.id ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100 text-charcoal'
              }`}
            >
              {localize(div.name)} ({div.districtCount})
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
        {filtered.map((dist) => (
          <DistrictCard key={dist.id} district={dist} />
        ))}
      </div>
    </div>
  );
};

