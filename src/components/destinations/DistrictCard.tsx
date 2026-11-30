import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, ArrowRight } from 'lucide-react';
import type { District } from '@/types';
import { useLanguage } from '@/hooks/useLanguage';
import { getDivisionById } from '@/services/dataService';
import { SafeImage } from '@/components/ui/SafeImage';

export const DistrictCard: React.FC<{ district: District }> = ({ district }) => {
  const { localize } = useLanguage();
  const division = getDivisionById(district.divisionId);

  return (
    <Link
      to={`/district/${district.slug}`}
      className="group rounded-2xl bg-white border border-forest-100 shadow-soft hover:shadow-card transition-all duration-300 overflow-hidden flex flex-col"
    >
      <div className="relative h-40 overflow-hidden">
        <SafeImage
          src={district.coverImage}
          alt={localize(district.name)}
          className="h-full w-full group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />
        {division && (
          <span
            className="absolute top-2.5 left-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm"
            style={{ backgroundColor: division.color }}
          >
            {localize(division.name)}
          </span>
        )}
        <div className="absolute bottom-2.5 left-3 right-3 text-white">
          <h3 className="font-display font-bold text-base leading-tight">
            {localize(district.name)}
          </h3>
          <p className="text-[11px] text-white/80">{district.name.bn}</p>
        </div>
      </div>
      <div className="p-4 flex-1 flex flex-col">
        <p className="text-xs text-charcoal/70 line-clamp-2 flex-1">
          {localize(district.shortDescription)}
        </p>
        <div className="mt-3 pt-2.5 border-t border-forest-50 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1 text-charcoal/60 truncate">
            <MapPin className="h-3.5 w-3.5 text-forest-500 shrink-0" />
            {district.famousAttractions[0]}
          </span>
          <ArrowRight className="h-3.5 w-3.5 text-forest-700 group-hover:translate-x-0.5 transition shrink-0" />
        </div>
      </div>
    </Link>
  );
};

