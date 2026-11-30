import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Heart,
  Share2,
  CalendarPlus,
  Navigation,
  MapPin,
  Clock,
  ShieldAlert,
  Camera,
  Accessibility,
  Check,
  ThumbsUp,
  Star,
  Bus,
  UtensilsCrossed,
  Building2,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  getAllPlaces,
  getCategoryById,
  getDistrictById,
  getDivisionById,
  getPlaceBySlug,
  getUpazilaById,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { calculateDistanceKm } from '@/utils/distance';
import { getGoogleMapsDirectionsUrl } from '@/utils/maps';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { DestinationGallery } from '@/components/destinations/DestinationGallery';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { TouristMap } from '@/components/maps/TouristMap';
import { Terrain3DMap } from '@/components/maps/Terrain3DMap';
import { WeatherCard } from '@/components/weather/WeatherCard';

export const DestinationPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { t } = useTranslation('common');
  const { t: td } = useTranslation('destinations');
  const { localize } = useLanguage();

  const customPlaces = useAppStore((s) => s.customPlaces);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const toggleWishlist = useAppStore((s) => s.toggleWishlist);
  const addPlaceToQuickPlanner = useAppStore((s) => s.addPlaceToQuickPlanner);
  const quickPlannerIds = useAppStore((s) => s.quickAddPlaceToPlanner);
  const reviews = useAppStore((s) => s.reviews);
  const addReview = useAppStore((s) => s.addReview);
  const markReviewHelpful = useAppStore((s) => s.markReviewHelpful);

  const place = getPlaceBySlug(slug, customPlaces);
  const allPlaces = useMemo(() => getAllPlaces(customPlaces), [customPlaces]);

  const [copiedShare, setCopiedShare] = useState(false);
  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');

  useDocumentTitle(place ? `${place.name.en} — Travel Guide` : 'Destination Not Found');

  const division = place ? getDivisionById(place.divisionId) : undefined;
  const district = place ? getDistrictById(place.districtId) : undefined;
  const upazila = place?.upazilaId ? getUpazilaById(place.upazilaId) : undefined;
  const category = place ? getCategoryById(place.categoryId) : undefined;

  const nearbyAttractions = useMemo(() => {
    if (!place) return [];
    return allPlaces
      .filter((p) => p.id !== place.id)
      .map((p) => ({
        place: p,
        distanceKm: calculateDistanceKm(
          place.coordinates.lat,
          place.coordinates.lng,
          p.coordinates.lat,
          p.coordinates.lng
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 3);
  }, [place, allPlaces]);

  const placeReviews = useMemo(
    () => (place ? reviews.filter((r) => r.placeId === place.id) : []),
    [place, reviews]
  );

  if (!place) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-forest-700">Destination not found</h1>
        <Link to="/explore" className="mt-4 inline-block text-forest-600 font-semibold underline">
          Explore all destinations
        </Link>
      </div>
    );
  }

  const saved = wishlistIds.includes(place.id);
  const inPlanner = quickPlannerIds.includes(place.id);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopiedShare(true);
    setTimeout(() => setCopiedShare(false), 2000);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewComment.trim()) return;
    addReview({
      id: `rev-${Date.now()}`,
      placeId: place.id,
      authorName: reviewName.trim(),
      date: new Date().toISOString().slice(0, 10),
      ratings: {
        overall: reviewRating,
        cleanliness: reviewRating,
        accessibility: reviewRating,
        safety: reviewRating,
        experience: reviewRating,
        value: reviewRating,
      },
      comment: reviewComment.trim(),
      helpfulCount: 0,
      isDemoReview: true,
    });
    setReviewName('');
    setReviewComment('');
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-10">
      <Breadcrumbs
        items={[
          ...(division ? [{ label: localize(division.name), to: `/division/${division.slug}` }] : []),
          ...(district ? [{ label: localize(district.name), to: `/district/${district.slug}` }] : []),
          ...(upazila ? [{ label: localize(upazila.name), to: `/upazila/${upazila.slug}` }] : []),
          { label: localize(place.name) },
        ]}
      />

      {/* Title & Action Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2 flex-wrap">
            {category && (
              <Link
                to={`/category/${category.slug}`}
                className="rounded-full bg-forest-700 text-white px-3 py-1 text-xs font-bold"
              >
                {localize(category.name)}
              </Link>
            )}
            <VerificationBadge status={place.verificationStatus} />
            {place.has3DView && (
              <span className="rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-0.5 text-xs font-semibold">
                {td('view3D')}
              </span>
            )}
            {place.has360Panorama && (
              <span className="rounded-full bg-warmOrange-50 text-warmOrange-600 border border-warmOrange-200 px-2.5 py-0.5 text-xs font-semibold">
                {td('view360')}
              </span>
            )}
          </div>
          <h1 className="font-display font-extrabold text-3xl sm:text-5xl text-forest-700">
            {localize(place.name)}
          </h1>
          <p className="text-sm text-charcoal/70 inline-flex items-center gap-1.5 flex-wrap">
            <MapPin className="h-4 w-4 text-warmOrange" />
            {upazila && <span>{localize(upazila.name)},</span>}
            {district && (
              <Link to={`/district/${district.slug}`} className="font-semibold hover:text-forest-600 underline">
                {localize(district.name)}
              </Link>
            )}
            {division && <span>• {localize(division.name)} Division</span>}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(place.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold border transition ${
              saved
                ? 'bg-rose-500 text-white border-rose-500'
                : 'bg-white text-forest-700 border-forest-200 hover:bg-forest-50'
            }`}
          >
            <Heart className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} />
            {saved ? t('saved') : t('save')}
          </button>

          <button
            type="button"
            onClick={() => addPlaceToQuickPlanner(place.id)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold border transition ${
              inPlanner
                ? 'bg-forest-50 text-forest-700 border-forest-500'
                : 'bg-white text-forest-700 border-forest-200 hover:bg-forest-50'
            }`}
          >
            {inPlanner ? <Check className="h-4 w-4" /> : <CalendarPlus className="h-4 w-4" />}
            {inPlanner ? 'In Planner' : t('addToItinerary')}
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold bg-white text-charcoal border border-forest-200 hover:bg-forest-50 transition"
          >
            <Share2 className="h-4 w-4" />
            {copiedShare ? 'Link Copied!' : t('share')}
          </button>

          <a
            href={getGoogleMapsDirectionsUrl(place.coordinates)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-bold bg-warmOrange hover:bg-warmOrange-500 text-white transition"
          >
            <Navigation className="h-4 w-4" />
            {t('navigate')}
          </a>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          <DestinationGallery images={place.images} title={localize(place.name)} />

          {/* Overview & Details */}
          <section className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-5">
            <div>
              <h2 className="font-display font-bold text-2xl text-forest-700 mb-2">{td('overview')}</h2>
              <p className="text-charcoal/80 leading-relaxed">{localize(place.description)}</p>
            </div>

            {place.history && (
              <div className="pt-4 border-t border-forest-50">
                <h3 className="font-display font-bold text-lg text-forest-700 mb-1">{td('history')}</h3>
                <p className="text-sm text-charcoal/80 leading-relaxed">{place.history}</p>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-forest-50 text-sm">
              <div className="rounded-2xl bg-offwhite p-4 space-y-1">
                <p className="font-bold text-forest-700 flex items-center gap-1.5">
                  <Clock className="h-4 w-4 text-forest-500" /> {td('openingHours')} &amp; {td('entranceFee')}
                </p>
                <p className="text-xs text-charcoal/75">
                  <strong>Hours:</strong> {place.openingHours || t('notAvailable')}
                </p>
                <p className="text-xs text-charcoal/75">
                  <strong>Fee:</strong> {place.entranceFee || t('notAvailable')}
                </p>
              </div>

              <div className="rounded-2xl bg-offwhite p-4 space-y-1">
                <p className="font-bold text-forest-700 flex items-center gap-1.5">
                  <Accessibility className="h-4 w-4 text-forest-500" /> {td('accessibility')}
                </p>
                <p className="text-xs text-charcoal/75">{place.accessibility}</p>
              </div>

              <div className="rounded-2xl bg-offwhite p-4 space-y-1">
                <p className="font-bold text-forest-700 flex items-center gap-1.5">
                  <Camera className="h-4 w-4 text-warmOrange" /> {td('photography')}
                </p>
                <p className="text-xs text-charcoal/75">{place.photographyInfo}</p>
              </div>

              <div className="rounded-2xl bg-amber-50/70 border border-amber-200/70 p-4 space-y-1">
                <p className="font-bold text-amber-900 flex items-center gap-1.5">
                  <ShieldAlert className="h-4 w-4 text-amber-700" /> {td('safety')}
                </p>
                <p className="text-xs text-amber-900/85">{place.safetyInfo}</p>
              </div>
            </div>

            {/* Facilities */}
            {place.facilities.length > 0 && (
              <div className="pt-4 border-t border-forest-50">
                <h3 className="font-bold text-sm text-forest-700 mb-2">{td('facilities')}</h3>
                <div className="flex flex-wrap gap-2">
                  {place.facilities.map((fac) => (
                    <span
                      key={fac}
                      className="rounded-full bg-forest-50 text-forest-700 px-3 py-1 text-xs font-medium"
                    >
                      {fac}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <p className="text-[11px] text-charcoal/50 pt-2 border-t border-forest-50">
              Source: {place.source} • Last updated: {place.lastUpdated}
            </p>
          </section>

          {/* 3D / 360° Experience when available */}
          {(place.has3DView || place.has360Panorama) && (
            <Terrain3DMap
              lat={place.coordinates.lat}
              lng={place.coordinates.lng}
              title={localize(place.name)}
              has3DView={place.has3DView}
              has360Panorama={place.has360Panorama}
              panoramaImageUrl={place.panoramaImageUrl}
            />
          )}

          {/* Location Map */}
          <section>
            <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
              Location &amp; Directions
            </h2>
            <TouristMap
              center={place.coordinates}
              zoom={12}
              primaryLabel={`${place.name.en}, Bangladesh`}
              pins={[
                {
                  id: place.id,
                  label: localize(place.name),
                  subtitle: district ? localize(district.name) : '',
                  lat: place.coordinates.lat,
                  lng: place.coordinates.lng,
                  highlight: true,
                },
                ...nearbyAttractions.map(({ place: np, distanceKm }) => ({
                  id: np.id,
                  label: localize(np.name),
                  subtitle: `${distanceKm} km away`,
                  lat: np.coordinates.lat,
                  lng: np.coordinates.lng,
                })),
              ]}
            />
          </section>

          {/* Community Reviews */}
          <section className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <h2 className="font-display font-bold text-2xl text-forest-700">{td('reviews')}</h2>
                <p className="text-xs text-charcoal/60">
                  Demo community reviews stored locally in your browser.
                </p>
              </div>
            </div>

            {placeReviews.length > 0 ? (
              <div className="space-y-4">
                {placeReviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl bg-offwhite p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <p className="font-bold text-sm text-forest-700">{rev.authorName}</p>
                        <p className="text-[11px] text-charcoal/50">{rev.date} • Demo Review</p>
                      </div>
                      <div className="inline-flex items-center gap-1 rounded-full bg-warmOrange/15 text-warmOrange-600 px-2.5 py-0.5 text-xs font-bold">
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {rev.ratings.overall}/5
                      </div>
                    </div>
                    <p className="text-sm text-charcoal/80">{rev.comment}</p>
                    <button
                      type="button"
                      onClick={() => markReviewHelpful(rev.id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-forest-700 hover:text-warmOrange"
                    >
                      <ThumbsUp className="h-3.5 w-3.5" /> Helpful ({rev.helpfulCount})
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-charcoal/60">No reviews yet. Be the first to share your travel tips!</p>
            )}

            <form onSubmit={handleReviewSubmit} className="space-y-3 pt-4 border-t border-forest-100">
              <h3 className="font-bold text-sm text-forest-700">Write a Traveler Review</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  placeholder="Your name"
                  className="rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2 text-sm outline-none"
                />
                <select
                  value={reviewRating}
                  onChange={(e) => setReviewRating(Number(e.target.value))}
                  aria-label="Overall rating"
                  className="rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2 text-sm outline-none"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} Stars — {n === 5 ? 'Excellent' : n === 4 ? 'Very Good' : n === 3 ? 'Good' : 'Fair'}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Share helpful travel tips, best time of day, road conditions, or local food recommendations..."
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
              />
              <button
                type="submit"
                className="rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold px-5 py-2.5 text-sm transition"
              >
                Post Review
              </button>
            </form>
          </section>
        </div>

        {/* Right Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          <WeatherCard
            lat={place.coordinates.lat}
            lng={place.coordinates.lng}
            bestSeason={place.bestTimeToVisit}
            locationName={localize(place.name)}
          />

          <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-4 text-sm">
            <h3 className="font-display font-bold text-base text-forest-700">Essential Travel Info</h3>
            <div className="space-y-3 text-charcoal/80">
              <div>
                <p className="text-xs font-bold uppercase text-charcoal/50 flex items-center gap-1">
                  <Bus className="h-3.5 w-3.5 text-forest-500" /> {td('howToGetThere')}
                </p>
                <p className="mt-1">{place.transportation}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-charcoal/50 flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5 text-forest-500" /> {td('accommodation')}
                </p>
                <p className="mt-1">{place.accommodationTips}</p>
              </div>
              <div>
                <p className="text-xs font-bold uppercase text-charcoal/50 flex items-center gap-1">
                  <UtensilsCrossed className="h-3.5 w-3.5 text-warmOrange" /> {td('localFood')}
                </p>
                <p className="mt-1">{place.foodTips}</p>
              </div>
            </div>
            <Link
              to="/travel-planner"
              className="block text-center rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold py-2.5 text-sm transition"
            >
              Build Itinerary &amp; Budget
            </Link>
          </div>
        </aside>
      </div>

      {/* Nearby Attractions */}
      <section>
        <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
          {td('nearbyAttractions')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {nearbyAttractions.map(({ place: near, distanceKm }) => (
            <div key={near.id} className="space-y-2">
              <span className="inline-block text-xs font-bold text-forest-600 bg-forest-50 px-3 py-1 rounded-full">
                ~{distanceKm} km away
              </span>
              <DestinationCard place={near} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

