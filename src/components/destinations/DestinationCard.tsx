import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, ArrowRight, Box, Eye } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { TouristPlace } from '@/types';
import { useLanguage } from '@/hooks/useLanguage';
import { useAppStore } from '@/store/useAppStore';
import { getDistrictById, getCategoryById } from '@/services/dataService';
import { SafeImage } from '@/components/ui/SafeImage';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { cn } from '@/utils/cn';

export const DestinationCard: React.FC<{ place: TouristPlace; className?: string }> = ({
  place,
  className,
}) => {
  const { t } = useTranslation('common');
  const { localize } = useLanguage();
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);

  const saved = wishlistIds.includes(place.id);
  const district = getDistrictById(place.districtId);
  const category = getCategoryById(place.categoryId);

  return (
    <article
      className={cn(
        'group rounded-3xl bg-white border border-forest-100/80 shadow-soft hover:shadow-card transition-all duration-300 overflow-hidden flex flex-col',
        className
      )}
    >
      <div className="relative h-52 overflow-hidden">
        <Link to={`/places/${place.slug}`} className="block h-full w-full">
          <SafeImage
            src={place.images[0]?.url}
            alt={localize(place.name)}
            className="h-full w-full group-hover:scale-105 transition-transform duration-500"
          />
        </Link>
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent pointer-events-none" />

        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {category && (
            <span className="rounded-full bg-white/95 backdrop-blur-sm text-forest-700 px-2.5 py-1 text-[11px] font-bold shadow-sm">
              {localize(category.name)}
            </span>
          )}
          {place.has3DView && (
            <span className="rounded-full bg-forest-700/90 text-white px-2 py-1 text-[10px] font-semibold inline-flex items-center gap-1">
              <Box className="h-3 w-3 text-warmOrange" />
              3D
            </span>
          )}
          {place.has360Panorama && (
            <span className="rounded-full bg-warmOrange text-white px-2 py-1 text-[10px] font-semibold inline-flex items-center gap-1">
              <Eye className="h-3 w-3" />
              360°
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => toggleWishlist(place.id)}
          aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'}
          className={cn(
            'absolute top-3 right-3 h-9 w-9 rounded-full flex items-center justify-center backdrop-blur-md transition shadow-sm',
            saved
              ? 'bg-rose-500 text-white'
              : 'bg-white/90 text-charcoal hover:bg-white hover:text-rose-500'
          )}
        >
          <Heart className={cn('h-4 w-4', saved && 'fill-current')} />
        </button>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white text-xs">
          <span className="inline-flex items-center gap-1 font-medium drop-shadow">
            <MapPin className="h-3.5 w-3.5 text-warmOrange" />
            {district ? localize(district.name) : place.districtId}
          </span>
          <span className="rounded-full bg-black/45 px-2 py-0.5 text-[11px] backdrop-blur-sm">
            {place.duration}
          </span>
        </div>
      </div>

      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <Link to={`/places/${place.slug}`} className="group-hover:text-forest-500 transition">
            <h3 className="font-display font-bold text-lg text-forest-700 leading-snug">
              {localize(place.name)}
            </h3>
          </Link>
        </div>
        <p className="text-sm text-charcoal/70 line-clamp-2 flex-1">
          {localize(place.shortDescription)}
        </p>

        <div className="mt-4 pt-3.5 border-t border-forest-50 flex items-center justify-between gap-2">
          <VerificationBadge status={place.verificationStatus} />
          <Link
            to={`/places/${place.slug}`}
            className="inline-flex items-center gap-1 text-sm font-bold text-forest-700 hover:text-warmOrange transition"
          >
            {t('explore')}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </article>
  );
};

