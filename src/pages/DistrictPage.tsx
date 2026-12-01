import React, { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Bus,
  Calendar,
  CheckCircle2,
  MapPin,
  ShieldAlert,
  UtensilsCrossed,
  Wallet,
  Building2,
  ArrowRight,
  ExternalLink,
  Navigation,
} from 'lucide-react';
import {
  districts,
  foods,
  getAllPlaces,
  getDistrictById,
  getDivisionById,
  getUpazilasByDistrict,
  hotels,
  transportRoutes,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { calculateDistanceKm } from '@/utils/distance';
import { getGoogleMapsSearchUrl } from '@/utils/maps';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { TouristMap } from '@/components/maps/TouristMap';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { DistrictCard } from '@/components/destinations/DistrictCard';
import { WeatherCard } from '@/components/weather/WeatherCard';
import { SafeImage } from '@/components/ui/SafeImage';

export const DistrictPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { localize } = useLanguage();
  const customPlaces = useAppStore((s) => s.customPlaces);
  const visitedDistrictIds = useAppStore((s) => s.userProfile.visitedDistrictIds);
  const toggleVisitedDistrict = useAppStore((s) => s.toggleVisitedDistrict);

  const district = getDistrictById(slug);
  const division = district ? getDivisionById(district.divisionId) : undefined;
  const [selectedCategory, setSelectedCategory] = useState('all');

  useDocumentTitle(district ? `${district.name.en} District Travel Guide` : 'District Not Found');

  const distPlaces = useMemo(
    () => (district ? getAllPlaces(customPlaces).filter((p) => p.districtId === district.id) : []),
    [district, customPlaces]
  );

  const filteredPlaces = useMemo(() => {
    if (selectedCategory === 'all') return distPlaces;
    return distPlaces.filter((p) => p.categoryId === selectedCategory);
  }, [distPlaces, selectedCategory]);

  const distUpazilas = useMemo(
    () => (district ? getUpazilasByDistrict(district.id) : []),
    [district]
  );

  const distHotels = useMemo(
    () => (district ? hotels.filter((h) => h.districtId === district.id) : []),
    [district]
  );

  const distFoods = useMemo(
    () => (district ? foods.filter((f) => f.districtId === district.id) : []),
    [district]
  );

  const distTransport = useMemo(
    () => (district ? transportRoutes.find((r) => r.toDistrictId === district.id) : undefined),
    [district]
  );

  const nearbyDistricts = useMemo(() => {
    if (!district) return [];
    return districts
      .filter((d) => d.id !== district.id)
      .map((d) => ({
        district: d,
        distKm: calculateDistanceKm(
          district.coordinates.lat,
          district.coordinates.lng,
          d.coordinates.lat,
          d.coordinates.lng
        ),
      }))
      .sort((a, b) => a.distKm - b.distKm)
      .slice(0, 4);
  }, [district]);

  if (!district) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-forest-700">District not found</h1>
        <Link to="/districts" className="mt-4 inline-block text-forest-600 font-semibold underline">
          Explore all 64 districts
        </Link>
      </div>
    );
  }

  const isVisited = visitedDistrictIds.includes(district.id);
  const placeCategories = Array.from(new Set(distPlaces.map((p) => p.categoryId)));

  return (
    <div className="pb-12">
      {/* Hero */}
      <section className="relative h-72 sm:h-96 overflow-hidden">
        <SafeImage
          src={district.coverImage}
          alt={localize(district.name)}
          className="h-full w-full"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/40 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 container mx-auto px-4 pb-8 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {division && (
                <Link
                  to={`/division/${division.slug}`}
                  className="rounded-full px-3 py-1 text-xs font-bold text-white"
                  style={{ backgroundColor: division.color }}
                >
                  {localize(division.name)} Division
                </Link>
              )}
              <VerificationBadge status={district.verificationStatus} />
            </div>
            <h1 className="font-display font-extrabold text-3xl sm:text-5xl">
              {localize(district.name)}
            </h1>
            <p className="text-white/85 text-sm sm:text-base mt-1">{district.name.bn}</p>
          </div>

          <button
            type="button"
            onClick={() => toggleVisitedDistrict(district.id)}
            className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition shrink-0 ${
              isVisited
                ? 'bg-emerald-500 text-white'
                : 'bg-white/20 hover:bg-white/30 backdrop-blur-md text-white border border-white/25'
            }`}
          >
            <CheckCircle2 className="h-4 w-4" />
            {isVisited ? 'Visited District' : 'Mark as Visited'}
          </button>
        </div>
      </section>

      <div className="container mx-auto px-4 py-8 space-y-12">
        <Breadcrumbs
          items={[
            { label: 'Divisions', to: '/divisions' },
            ...(division ? [{ label: localize(division.name), to: `/division/${division.slug}` }] : []),
            { label: localize(district.name) },
          ]}
        />

        {/* Overview + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 space-y-8">
            <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-4">
              <h2 className="font-display font-bold text-2xl text-forest-700">
                Introduction to {localize(district.name)}
              </h2>
              <p className="text-charcoal/80 leading-relaxed">
                {localize(district.longDescription)}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="rounded-2xl bg-offwhite p-3.5">
                  <p className="text-[11px] font-bold uppercase text-charcoal/50 flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5 text-forest-500" /> Best Time
                  </p>
                  <p className="text-sm font-semibold text-forest-700 mt-1">{district.bestTimeToVisit}</p>
                </div>
                <div className="rounded-2xl bg-offwhite p-3.5">
                  <p className="text-[11px] font-bold uppercase text-charcoal/50 flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5 text-warmOrange" /> Est. Daily Budget
                  </p>
                  <p className="text-sm font-semibold text-forest-700 mt-1">
                    {district.estimatedDailyBudgetBdt || '1,500 – 4,500 BDT (Est.)'}
                  </p>
                </div>
                <div className="rounded-2xl bg-offwhite p-3.5">
                  <p className="text-[11px] font-bold uppercase text-charcoal/50 flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-forest-500" /> Coordinates
                  </p>
                  <p className="text-sm font-semibold text-forest-700 mt-1">
                    {district.coordinates.lat.toFixed(3)}°N, {district.coordinates.lng.toFixed(3)}°E
                  </p>
                </div>
              </div>

              {(district.history || district.localCulture || district.safetyNote) && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-forest-50 text-sm">
                  {district.history && (
                    <div>
                      <h3 className="font-bold text-forest-700 mb-1">History</h3>
                      <p className="text-charcoal/75">{district.history}</p>
                    </div>
                  )}
                  {district.localCulture && (
                    <div>
                      <h3 className="font-bold text-forest-700 mb-1">Local Culture</h3>
                      <p className="text-charcoal/75">{district.localCulture}</p>
                    </div>
                  )}
                  {district.safetyNote && (
                    <div className="sm:col-span-2 rounded-2xl bg-amber-50 border border-amber-200 p-3.5 flex items-start gap-2.5 text-amber-900 text-xs">
                      <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
                      <span><strong>Travel Safety Note:</strong> {district.safetyNote}</span>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Interactive Location Map */}
            <section>
              <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
                {localize(district.name)} Map &amp; Attractions
              </h2>
              <TouristMap
                center={district.coordinates}
                zoom={10}
                primaryLabel={`${district.name.en}, Bangladesh`}
                pins={[
                  {
                    id: district.id,
                    label: `${localize(district.name)} Center`,
                    subtitle: 'District HQ',
                    lat: district.coordinates.lat,
                    lng: district.coordinates.lng,
                    highlight: true,
                  },
                  ...distPlaces.map((p) => ({
                    id: p.id,
                    label: localize(p.name),
                    subtitle: p.categoryId,
                    lat: p.coordinates.lat,
                    lng: p.coordinates.lng,
                  })),
                ]}
              />
            </section>

            {/* Upazilas in District */}
            {distUpazilas.length > 0 && (
              <section>
                <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
                  Featured Upazilas in {localize(district.name)}
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {distUpazilas.map((u) => (
                    <Link
                      key={u.id}
                      to={`/upazila/${u.slug}`}
                      className="rounded-2xl bg-white border border-forest-100 p-4 shadow-soft hover:shadow-card transition flex items-center gap-4"
                    >
                      <SafeImage src={u.coverImage} alt={localize(u.name)} className="h-16 w-16 rounded-xl shrink-0" />
                      <div className="min-w-0 flex-1">
                        <h3 className="font-display font-bold text-base text-forest-700">{localize(u.name)} Upazila</h3>
                        <p className="text-xs text-charcoal/70 line-clamp-2 mt-0.5">{localize(u.introduction)}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-forest-600 shrink-0" />
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {/* Tourist Places in District */}
            <section>
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <h2 className="font-display font-bold text-2xl text-forest-700">
                  Tourist Attractions
                </h2>
                {placeCategories.length > 1 && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory('all')}
                      className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        selectedCategory === 'all' ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100'
                      }`}
                    >
                      All
                    </button>
                    {placeCategories.map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                          selectedCategory === cat ? 'bg-forest-700 text-white' : 'bg-white border border-forest-100'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {filteredPlaces.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-6">
                  {filteredPlaces.map((place) => (
                    <DestinationCard key={place.id} place={place} />
                  ))}
                </div>
              )}

              {/* Rich Photo Cards for District's Mentioned Famous Attractions */}
              {(() => {
                const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
                const details = district.attractionDetails || [];
                const extraAttractions = details.filter(
                  (attr) =>
                    !distPlaces.some(
                      (p) =>
                        norm(p.name.en).includes(norm(attr.name)) ||
                        norm(attr.name).includes(norm(p.name.en))
                    )
                );
                const cardsToShow = filteredPlaces.length > 0 ? extraAttractions : details;

                if (cardsToShow.length === 0 && filteredPlaces.length === 0) {
                  return (
                    <div className="rounded-2xl bg-white border border-forest-100 p-6 space-y-3">
                      <p className="font-bold text-forest-700">
                        Notable Highlights in {localize(district.name)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {district.famousAttractions.map((item) => (
                          <span
                            key={item}
                            className="inline-flex items-center gap-1 rounded-full bg-forest-50 text-forest-700 px-3 py-1.5 text-xs font-semibold"
                          >
                            <MapPin className="h-3.5 w-3.5" /> {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                }

                if (cardsToShow.length === 0) return null;

                return (
                  <div className="space-y-4">
                    {filteredPlaces.length > 0 && (
                      <h3 className="font-display font-bold text-lg text-forest-700">
                        More Notable Places in {localize(district.name)}
                      </h3>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      {cardsToShow.map((attr) => (
                        <article
                          key={attr.name}
                          className="group rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden flex flex-col transition"
                        >
                          <div className="relative h-48 overflow-hidden">
                            <SafeImage
                              src={attr.image}
                              alt={attr.name}
                              className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-transparent to-transparent" />
                            <div className="absolute bottom-3 left-3 right-3 text-white">
                              <span className="inline-flex items-center gap-1 text-[11px] text-warmOrange-200 font-semibold">
                                <MapPin className="h-3 w-3" /> {localize(district.name)}
                              </span>
                              <h4 className="font-display font-bold text-base leading-snug">
                                {attr.name}
                              </h4>
                            </div>
                          </div>
                          <div className="p-4 flex-1 flex flex-col">
                            <p className="text-sm text-charcoal/75 leading-relaxed flex-1">
                              {attr.description}
                            </p>
                            <p className="text-[10px] text-charcoal/45 mt-2 truncate">
                              Photo: {attr.imageAttribution}
                            </p>
                            <div className="mt-3 pt-3 border-t border-forest-50 flex items-center justify-between gap-2 text-xs">
                              <a
                                href={getGoogleMapsSearchUrl(`${attr.name}, ${district.name.en}, Bangladesh`)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-bold text-forest-700 hover:text-warmOrange transition"
                              >
                                <Navigation className="h-3.5 w-3.5" /> Google Maps
                              </a>
                              {attr.wikiUrl && (
                                <a
                                  href={attr.wikiUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 font-semibold text-charcoal/65 hover:text-forest-700 transition"
                                >
                                  Wikipedia <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </article>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </section>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            <WeatherCard
              lat={district.coordinates.lat}
              lng={district.coordinates.lng}
              bestSeason={district.bestTimeToVisit}
              locationName={localize(district.name)}
            />

            {/* How to travel from Dhaka */}
            <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-3">
              <h3 className="font-display font-bold text-base text-forest-700 inline-flex items-center gap-2">
                <Bus className="h-5 w-5 text-forest-500" />
                How to Travel from Dhaka
              </h3>
              <p className="text-sm text-charcoal/80 leading-relaxed">{district.transportFromDhaka}</p>
              {distTransport && (
                <div className="rounded-2xl bg-offwhite p-3.5 text-xs space-y-1.5">
                  <p><strong>Modes:</strong> {distTransport.modes.join(', ')}</p>
                  <p><strong>Est. Duration:</strong> {distTransport.estimatedDuration}</p>
                  {distTransport.estimatedCostBdt && (
                    <p><strong>Est. Fare:</strong> {distTransport.estimatedCostBdt}</p>
                  )}
                  <p className="text-charcoal/70">{distTransport.tips}</p>
                </div>
              )}
            </div>

            {/* Popular Local Food */}
            <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-3">
              <h3 className="font-display font-bold text-base text-forest-700 inline-flex items-center gap-2">
                <UtensilsCrossed className="h-5 w-5 text-warmOrange" />
                Local Food &amp; Specialties
              </h3>
              <div className="flex flex-wrap gap-2">
                {district.popularFood.map((food) => (
                  <span
                    key={food}
                    className="rounded-full bg-warmOrange-50 text-warmOrange-600 border border-warmOrange-200 px-3 py-1 text-xs font-semibold"
                  >
                    {food}
                  </span>
                ))}
              </div>
              {distFoods.map((f) => (
                <div key={f.id} className="pt-2 border-t border-forest-50 text-xs">
                  <p className="font-bold text-forest-700">{localize(f.name)}</p>
                  <p className="text-charcoal/70 mt-0.5">{f.whereToTry}</p>
                </div>
              ))}
            </div>

            {/* Hotels */}
            {distHotels.length > 0 && (
              <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-3">
                <h3 className="font-display font-bold text-base text-forest-700 inline-flex items-center gap-2">
                  <Building2 className="h-5 w-5 text-forest-500" />
                  Stays &amp; Resorts (Demo)
                </h3>
                {distHotels.map((h) => (
                  <div key={h.id} className="rounded-2xl bg-offwhite p-3 text-xs space-y-1">
                    <p className="font-bold text-forest-700">{h.name}</p>
                    <p className="text-charcoal/70">{h.type} • {h.priceRangeBdt}</p>
                  </div>
                ))}
                <Link
                  to={`/hotels?district=${district.id}`}
                  className="block text-center text-xs font-bold text-forest-700 hover:text-warmOrange"
                >
                  Explore Accommodations →
                </Link>
              </div>
            )}
          </aside>
        </div>

        {/* Nearby Districts */}
        <section>
          <h2 className="font-display font-bold text-2xl text-forest-700 mb-4">
            Nearby Districts
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {nearbyDistricts.map(({ district: near }) => (
              <DistrictCard key={near.id} district={near} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
};

