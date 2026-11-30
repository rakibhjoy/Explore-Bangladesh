import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Compass } from 'lucide-react';
import { getAllPlaces } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { DestinationCard } from '@/components/destinations/DestinationCard';

export const WishlistPage: React.FC = () => {
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const customPlaces = useAppStore((s) => s.customPlaces);
  useDocumentTitle('Saved Destinations Wishlist');

  const savedPlaces = useMemo(
    () => getAllPlaces(customPlaces).filter((p) => wishlistIds.includes(p.id)),
    [wishlistIds, customPlaces]
  );

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Wishlist' }]} />
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700 flex items-center gap-2.5">
          <Heart className="h-8 w-8 text-rose-500 fill-current" />
          Saved Destinations ({savedPlaces.length})
        </h1>
        <p className="text-charcoal/70 mt-1.5">
          Your saved places across Bangladesh, persisted locally in your browser.
        </p>
      </div>

      {savedPlaces.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {savedPlaces.map((p) => (
            <DestinationCard key={p.id} place={p} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl bg-white border border-forest-100 p-12 text-center space-y-4">
          <Compass className="h-12 w-12 text-forest-300 mx-auto" />
          <p className="font-display font-bold text-xl text-forest-700">Your wishlist is empty</p>
          <p className="text-sm text-charcoal/65">Tap the heart icon on any destination card to save it for your next trip.</p>
          <Link
            to="/explore"
            className="inline-block rounded-xl bg-forest-700 text-white font-bold px-5 py-2.5 text-sm"
          >
            Explore Destinations
          </Link>
        </div>
      )}
    </div>
  );
};

