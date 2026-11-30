import React, { useMemo, useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Compass, Layers, UtensilsCrossed, Building2, BookOpen, Clock, X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  categories,
  districts,
  divisions,
  foods,
  getAllPlaces,
  hotels,
  travelGuides,
  upazilas,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { cn } from '@/utils/cn';

interface SearchResultItem {
  id: string;
  title: string;
  subtitle: string;
  type: 'Place' | 'District' | 'Division' | 'Upazila' | 'Category' | 'Hotel' | 'Food' | 'Guide';
  url: string;
  keywords: string;
}

const ALIAS_MAP: Record<string, string[]> = {
  'sea beach': ['beach', 'beaches', 'cox', 'kuakata', 'patenga'],
  'কক্সবাজার': ['coxs bazar', 'beach'],
  'সিলেট': ['sylhet', 'ratargul', 'jaflong'],
  'সুন্দরবন': ['sundarbans', 'khulna', 'mangrove'],
  'সাজেক': ['sajek', 'rangamati'],
  'পাহাড়': ['mountain', 'mountains', 'bandarban', 'nilgiri'],
  'চা বাগান': ['tea', 'sreemangal'],
  'খাবার': ['food', 'biryani', 'mezban'],
};

interface GlobalSearchProps {
  variant?: 'hero' | 'navbar';
  onResultSelect?: () => void;
}

export const GlobalSearch: React.FC<GlobalSearchProps> = ({
  variant = 'hero',
  onResultSelect,
}) => {
  const { t } = useTranslation('common');
  const { localize } = useLanguage();
  const navigate = useNavigate();
  const customPlaces = useAppStore((s) => s.customPlaces);
  const recentSearches = useAppStore((s) => s.recentSearches);
  const addRecentSearch = useAppStore((s) => s.addRecentSearch);

  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const searchIndex = useMemo<SearchResultItem[]>(() => {
    const items: SearchResultItem[] = [];
    getAllPlaces(customPlaces).forEach((p) => {
      items.push({
        id: `place-${p.id}`,
        title: localize(p.name),
        subtitle: `${p.districtId} • ${p.categoryId}`,
        type: 'Place',
        url: `/places/${p.slug}`,
        keywords: `${p.name.en} ${p.name.bn} ${p.name.hi || ''} ${p.districtId} ${p.categoryId} ${p.shortDescription.en}`.toLowerCase(),
      });
    });
    districts.forEach((d) => {
      items.push({
        id: `dist-${d.id}`,
        title: localize(d.name),
        subtitle: `${d.name.bn} • District`,
        type: 'District',
        url: `/district/${d.slug}`,
        keywords: `${d.name.en} ${d.name.bn} ${d.name.hi || ''} ${d.divisionId} ${d.famousAttractions.join(' ')}`.toLowerCase(),
      });
    });
    divisions.forEach((div) => {
      items.push({
        id: `div-${div.id}`,
        title: `${localize(div.name)} Division`,
        subtitle: `${div.districtCount} Districts`,
        type: 'Division',
        url: `/division/${div.slug}`,
        keywords: `${div.name.en} ${div.name.bn} ${div.name.hi || ''} division`.toLowerCase(),
      });
    });
    upazilas.forEach((u) => {
      items.push({
        id: `upz-${u.id}`,
        title: localize(u.name),
        subtitle: `${u.districtId} • Upazila`,
        type: 'Upazila',
        url: `/upazila/${u.slug}`,
        keywords: `${u.name.en} ${u.name.bn} ${u.name.hi || ''} ${u.districtId}`.toLowerCase(),
      });
    });
    categories.forEach((c) => {
      items.push({
        id: `cat-${c.id}`,
        title: localize(c.name),
        subtitle: 'Category',
        type: 'Category',
        url: `/category/${c.slug}`,
        keywords: `${c.name.en} ${c.name.bn} ${c.name.hi || ''} ${c.slug}`.toLowerCase(),
      });
    });
    hotels.forEach((h) => {
      items.push({
        id: `hotel-${h.id}`,
        title: h.name,
        subtitle: `${h.type} • ${h.districtId}`,
        type: 'Hotel',
        url: `/hotels?district=${h.districtId}`,
        keywords: `${h.name} ${h.type} ${h.districtId} hotel resort`.toLowerCase(),
      });
    });
    foods.forEach((f) => {
      items.push({
        id: `food-${f.id}`,
        title: localize(f.name),
        subtitle: `${f.origin} • Food`,
        type: 'Food',
        url: `/food?district=${f.districtId}`,
        keywords: `${f.name.en} ${f.name.bn} ${f.name.hi || ''} ${f.origin} food`.toLowerCase(),
      });
    });
    travelGuides.forEach((g) => {
      items.push({
        id: `guide-${g.id}`,
        title: localize(g.title),
        subtitle: g.category,
        type: 'Guide',
        url: `/travel-guides/${g.slug}`,
        keywords: `${g.title.en} ${g.title.bn} ${g.category} guide`.toLowerCase(),
      });
    });
    return items;
  }, [customPlaces, localize]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const expandedTerms = [q];
    Object.entries(ALIAS_MAP).forEach(([alias, targets]) => {
      if (q.includes(alias) || alias.includes(q)) {
        expandedTerms.push(...targets);
      }
    });
    return searchIndex
      .filter((item) => expandedTerms.some((term) => item.keywords.includes(term)))
      .slice(0, 8);
  }, [query, searchIndex]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = (item: SearchResultItem) => {
    addRecentSearch(item.title);
    setOpen(false);
    setQuery('');
    navigate(item.url);
    onResultSelect?.();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || results.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      handleSelect(results[activeIndex]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const renderIcon = (type: SearchResultItem['type']) => {
    switch (type) {
      case 'Place':
        return <MapPin className="h-4 w-4 text-warmOrange" />;
      case 'District':
      case 'Upazila':
        return <Compass className="h-4 w-4 text-forest-500" />;
      case 'Division':
      case 'Category':
        return <Layers className="h-4 w-4 text-forest-700" />;
      case 'Hotel':
        return <Building2 className="h-4 w-4 text-sky-600" />;
      case 'Food':
        return <UtensilsCrossed className="h-4 w-4 text-amber-600" />;
      default:
        return <BookOpen className="h-4 w-4 text-emerald-700" />;
    }
  };

  return (
    <div ref={wrapperRef} className={cn('relative w-full', variant === 'hero' ? 'max-w-2xl' : 'max-w-xs')}>
      <div
        className={cn(
          'flex items-center rounded-2xl border transition',
          variant === 'hero'
            ? 'bg-white/95 backdrop-blur-md border-white/40 shadow-float px-4 py-2.5'
            : 'bg-offwhite border-forest-200 focus-within:bg-white focus-within:border-forest-500 px-3 py-1.5'
        )}
      >
        <Search className={cn('shrink-0 text-forest-600', variant === 'hero' ? 'h-5 w-5 mr-3' : 'h-4 w-4 mr-2')} />
        <input
          type="text"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setActiveIndex(0);
            setOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={t('searchPlaceholder')}
          aria-label={t('searchPlaceholder')}
          className={cn(
            'w-full bg-transparent outline-none text-charcoal placeholder:text-charcoal/50',
            variant === 'hero' ? 'text-sm sm:text-base' : 'text-xs sm:text-sm'
          )}
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            aria-label="Clear search"
            className="p-1 text-charcoal/40 hover:text-charcoal"
          >
            <X className="h-4 w-4" />
          </button>
        )}
        {variant === 'hero' && (
          <button
            type="button"
            onClick={() => {
              if (results[0]) handleSelect(results[0]);
              else navigate(`/explore?q=${encodeURIComponent(query)}`);
            }}
            className="ml-2 rounded-xl bg-forest-700 hover:bg-forest-600 text-white text-sm font-semibold px-4 py-2 transition shrink-0"
          >
            {t('search')}
          </button>
        )}
      </div>

      {open && (
        <div className="absolute left-0 right-0 mt-2 rounded-2xl bg-white border border-forest-100 shadow-float z-50 overflow-hidden text-left">
          {!query.trim() ? (
            <div className="p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal/50 mb-2 flex items-center gap-1">
                <Clock className="h-3 w-3" /> Popular &amp; Recent Searches
              </p>
              <div className="flex flex-wrap gap-1.5">
                {recentSearches.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="rounded-full bg-offwhite hover:bg-forest-50 text-xs font-medium text-charcoal px-3 py-1 transition"
                  >
                    {term}
                  </button>
                ))}
                {['কক্সবাজার', 'সিলেট', 'Sajek', 'Sundarbans', 'sea beach'].map((alias) => (
                  <button
                    key={alias}
                    type="button"
                    onClick={() => setQuery(alias)}
                    className="rounded-full bg-forest-50 hover:bg-forest-100 text-xs font-medium text-forest-700 px-3 py-1 transition"
                  >
                    {alias}
                  </button>
                ))}
              </div>
            </div>
          ) : results.length > 0 ? (
            <ul role="listbox" className="divide-y divide-forest-50 max-h-80 overflow-y-auto">
              {results.map((item, idx) => (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => handleSelect(item)}
                    className={cn(
                      'w-full px-4 py-2.5 flex items-center justify-between gap-3 text-left transition',
                      idx === activeIndex ? 'bg-forest-50' : 'hover:bg-offwhite'
                    )}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-xl bg-offwhite flex items-center justify-center shrink-0">
                        {renderIcon(item.type)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-charcoal truncate">{item.title}</p>
                        <p className="text-xs text-charcoal/60 truncate">{item.subtitle}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-forest-50 text-forest-700 shrink-0">
                      {item.type}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-center text-sm text-charcoal/60">
              {t('noResults')} Try "Sylhet", "কক্সবাজার", or "Beaches".
            </div>
          )}
        </div>
      )}
    </div>
  );
};

