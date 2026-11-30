import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { categories, districts, divisions, getAllPlaces } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DestinationCard } from '@/components/destinations/DestinationCard';

export const ExplorePage: React.FC = () => {
  const { t } = useTranslation('common');
  const { localize } = useLanguage();
  const [searchParams] = useSearchParams();
  const customPlaces = useAppStore((s) => s.customPlaces);
  const allPlaces = useMemo(() => getAllPlaces(customPlaces), [customPlaces]);

  useDocumentTitle('Explore Destinations Across Bangladesh');

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [divisionId, setDivisionId] = useState(searchParams.get('division') || 'all');
  const [districtId, setDistrictId] = useState(searchParams.get('district') || 'all');
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || 'all');
  const [difficulty, setDifficulty] = useState('all');

  const availableDistricts = useMemo(() => {
    if (divisionId === 'all') return districts;
    return districts.filter((d) => d.divisionId === divisionId);
  }, [divisionId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allPlaces.filter((p) => {
      if (divisionId !== 'all' && p.divisionId !== divisionId) return false;
      if (districtId !== 'all' && p.districtId !== districtId) return false;
      if (categoryId !== 'all' && p.categoryId !== categoryId) return false;
      if (difficulty !== 'all' && p.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        p.name.en.toLowerCase().includes(q) ||
        p.name.bn.includes(q) ||
        (p.name.hi && p.name.hi.includes(q)) ||
        p.shortDescription.en.toLowerCase().includes(q) ||
        p.districtId.includes(q) ||
        p.categoryId.includes(q)
      );
    });
  }, [allPlaces, query, divisionId, districtId, categoryId, difficulty]);

  const resetFilters = () => {
    setQuery('');
    setDivisionId('all');
    setDistrictId('all');
    setCategoryId('all');
    setDifficulty('all');
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <Breadcrumbs items={[{ label: 'Explore Destinations' }]} />

      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          Explore Bangladesh Destinations
        </h1>
        <p className="text-charcoal/70 mt-2 max-w-2xl">
          Filter tourist attractions across all 8 divisions, 64 districts, and 17 experience categories.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="rounded-3xl bg-white border border-forest-100 shadow-soft p-4 sm:p-5 mb-8 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="h-4 w-4 text-charcoal/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('searchPlaceholder')}
              className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-forest-200 bg-offwhite focus:bg-white text-sm outline-none"
            />
          </div>

          <select
            value={divisionId}
            onChange={(e) => {
              setDivisionId(e.target.value);
              setDistrictId('all');
            }}
            aria-label="Filter by division"
            className="rounded-xl border border-forest-200 bg-offwhite px-3 py-2.5 text-sm outline-none"
          >
            <option value="all">{t('allDivisions')}</option>
            {divisions.map((div) => (
              <option key={div.id} value={div.id}>
                {localize(div.name)}
              </option>
            ))}
          </select>

          <select
            value={districtId}
            onChange={(e) => setDistrictId(e.target.value)}
            aria-label="Filter by district"
            className="rounded-xl border border-forest-200 bg-offwhite px-3 py-2.5 text-sm outline-none"
          >
            <option value="all">{t('allDistricts')}</option>
            {availableDistricts.map((dist) => (
              <option key={dist.id} value={dist.id}>
                {localize(dist.name)}
              </option>
            ))}
          </select>

          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-forest-200 bg-offwhite px-3 py-2.5 text-sm outline-none"
          >
            <option value="all">{t('allCategories')}</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {localize(cat.name)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-forest-50">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-charcoal/60 inline-flex items-center gap-1">
              <SlidersHorizontal className="h-3.5 w-3.5" /> Difficulty:
            </span>
            {['all', 'Easy', 'Moderate', 'Challenging'].map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setDifficulty(level)}
                className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                  difficulty === level
                    ? 'bg-forest-700 text-white'
                    : 'bg-offwhite text-charcoal/70 hover:bg-forest-50'
                }`}
              >
                {level === 'all' ? 'All' : level}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="font-semibold text-forest-700">
              Showing {filtered.length} destinations
            </span>
            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1 text-charcoal/70 hover:text-forest-700 font-medium"
            >
              <RotateCcw className="h-3.5 w-3.5" /> {t('reset')}
            </button>
          </div>
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((place) => (
            <DestinationCard key={place.id} place={place} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-forest-100 p-12 text-center">
          <p className="text-lg font-bold text-forest-700">{t('noResults')}</p>
          <p className="text-sm text-charcoal/60 mt-1">Try resetting your filters or searching another keyword.</p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 rounded-xl bg-forest-700 text-white px-5 py-2.5 text-sm font-semibold"
          >
            {t('reset')} Filters
          </button>
        </div>
      )}
    </div>
  );
};

