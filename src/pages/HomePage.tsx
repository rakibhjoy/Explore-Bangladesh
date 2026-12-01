import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Compass,
  Map as MapIcon,
  Shuffle,
  Calendar,
  Wallet,
  HeartHandshake,
  Mountain,
  Users,
  Sparkles,
  BookOpen,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import {
  categories,
  divisions,
  getAllPlaces,
  travelGuides,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import { BangladeshMap } from '@/components/maps/BangladeshMap';
import { DestinationCard } from '@/components/destinations/DestinationCard';
import { SafeImage } from '@/components/ui/SafeImage';

const EXPERIENCES = [
  {
    title: 'Sunrise at Kuakata & Cox\'s Bazar',
    subtitle: 'Golden coastal mornings along the Bay of Bengal',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/8/89/A_dusk_at_Cox%27s_Bazar_sea_beach.jpg/1280px-A_dusk_at_Cox%27s_Bazar_sea_beach.jpg',
    to: '/category/beaches',
  },
  {
    title: 'Tea Garden Walking in Sreemangal',
    subtitle: 'Emerald slopes, rainforest trails & Seven Layer Tea',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/1/1e/Sreemangal_tea_garden_2017-08-20.jpg/1280px-Sreemangal_tea_garden_2017-08-20.jpg',
    to: '/category/tea-gardens',
  },
  {
    title: 'Haor & Swamp Boat Expeditions',
    subtitle: 'Drift through Ratargul and Tanguar Haor wetlands',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f6/%E0%A6%AA%E0%A6%BE%E0%A6%A8%E0%A6%BF%E0%A6%A4%E0%A7%87_%E0%A6%A8%E0%A6%BF%E0%A6%AE%E0%A6%9C%E0%A7%8D%E0%A6%9C%E0%A6%BF%E0%A6%A4_%E0%A6%B0%E0%A6%BE%E0%A6%A4%E0%A6%BE%E0%A6%B0%E0%A6%97%E0%A7%81%E0%A6%B2_%E0%A6%9C%E0%A6%B2%E0%A6%BE%E0%A6%AC%E0%A6%A8%E0%A7%87%E0%A6%B0_%E0%A6%97%E0%A6%BE%E0%A6%9B.jpg/1280px-%E0%A6%AA%E0%A6%BE%E0%A6%A8%E0%A6%BF%E0%A6%A4%E0%A7%87_%E0%A6%A8%E0%A6%BF%E0%A6%AE%E0%A6%9C%E0%A7%8D%E0%A6%9C%E0%A6%BF%E0%A6%A4_%E0%A6%B0%E0%A6%BE%E0%A6%A4%E0%A6%BE%E0%A6%B0%E0%A6%97%E0%A7%81%E0%A6%B2_%E0%A6%9C%E0%A6%B2%E0%A6%BE%E0%A6%AC%E0%A6%A8%E0%A7%87%E0%A6%B0_%E0%A6%97%E0%A6%BE%E0%A6%9B.jpg',
    to: '/category/rivers',
  },
  {
    title: 'Hill Tracts Trekking & Clouds',
    subtitle: 'Sajek Valley, Nilgiri, and Sangu River trails',
    image: 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Sajek_Valley_2_%28cropped%29.jpg/1280px-Sajek_Valley_2_%28cropped%29.jpg',
    to: '/category/mountains',
  },
];

const TRIP_PLANS = [
  { title: 'Weekend Escape', type: 'Friends', desc: '2-day itineraries to Sylhet, Sitakunda, or Sonargaon.', icon: Compass },
  { title: 'Family Vacation', type: 'Family', desc: 'Comfortable coastal and resort-friendly routes.', icon: Users },
  { title: 'Budget Explorer', type: 'Budget', desc: 'Train, launch, and local cuisine trips under budget.', icon: Wallet },
  { title: 'Romantic Honeymoon', type: 'Couple', desc: 'Tea estates, cloud cottages, and tranquil beaches.', icon: HeartHandshake },
  { title: 'Mountain Adventure', type: 'Adventure', desc: 'Bandarban peaks, Nafakhum treks, and Sundarbans.', icon: Mountain },
  { title: '7-Day Bangladesh Tour', type: 'Group', desc: 'Complete national circuit: Dhaka, Sylhet & Coast.', icon: Calendar },
];

export const HomePage: React.FC = () => {
  const { t } = useTranslation('common');
  const { t: td } = useTranslation('destinations');
  const { localize } = useLanguage();
  const navigate = useNavigate();
  const customPlaces = useAppStore((s) => s.customPlaces);
  const allPlaces = useMemo(() => getAllPlaces(customPlaces), [customPlaces]);

  useDocumentTitle('Discover Every Corner of Bangladesh');

  const featuredPlaces = useMemo(
    () => allPlaces.filter((p) => p.isFeatured).slice(0, 6),
    [allPlaces]
  );
  const trendingPlaces = useMemo(
    () => allPlaces.filter((p) => p.isTrending).slice(0, 4),
    [allPlaces]
  );

  const handleSurpriseMe = () => {
    const random = allPlaces[Math.floor(Math.random() * allPlaces.length)];
    if (random) navigate(`/places/${random.slug}`);
  };

  return (
    <div className="space-y-16 sm:space-y-20">
      {/* Section 2 — Hero */}
      <section className="relative min-h-[580px] lg:min-h-[640px] flex items-center overflow-hidden">
        <img
          src="https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e9/Sajek_Valley_2_%28cropped%29.jpg/1280px-Sajek_Valley_2_%28cropped%29.jpg"
          alt="Sajek Valley, Bangladesh — Wikimedia Commons"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-forest-900/85 via-forest-800/70 to-forest-700/50" />

        <div className="relative container mx-auto px-4 py-16 lg:py-24 text-white">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            className="max-w-3xl space-y-6"
          >
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/20 px-4 py-1.5 text-xs sm:text-sm font-semibold text-warmOrange-200">
              <Sparkles className="h-4 w-4 text-warmOrange" />
              8 Divisions • 64 Districts • National Tourism Platform
            </span>

            <h1 className="font-display font-extrabold text-3xl sm:text-5xl lg:text-6xl leading-[1.12] tracking-tight">
              {t('heroHeadline')}
            </h1>

            <p className="text-base sm:text-lg text-white/85 max-w-2xl leading-relaxed">
              {t('heroSubheadline')}
            </p>

            {/* Hero Global Search */}
            <div className="pt-2">
              <GlobalSearch variant="hero" />
            </div>

            {/* Hero Action Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-2xl bg-warmOrange hover:bg-warmOrange-500 text-white font-bold px-6 py-3.5 text-sm shadow-float transition"
              >
                <Compass className="h-4 w-4" />
                {t('exploreBangladesh')}
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center gap-2 rounded-2xl bg-white/15 hover:bg-white/25 backdrop-blur-md border border-white/25 text-white font-semibold px-6 py-3.5 text-sm transition"
              >
                <MapIcon className="h-4 w-4" />
                {t('openInteractiveMap')}
              </Link>
              <button
                type="button"
                onClick={handleSurpriseMe}
                className="inline-flex items-center gap-2 rounded-2xl bg-forest-700/90 hover:bg-forest-600 border border-forest-400/40 text-white font-semibold px-5 py-3.5 text-sm transition"
              >
                <Shuffle className="h-4 w-4 text-warmOrange" />
                {t('surpriseMe')}
              </button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 3 — Interactive Bangladesh Map */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-forest-500">
              GIS National Explorer
            </span>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700 mt-1">
              {td('interactiveMapTitle')}
            </h2>
            <p className="text-sm sm:text-base text-charcoal/70 mt-1 max-w-2xl">
              {td('interactiveMapSubtitle')}
            </p>
          </div>
          <Link
            to="/map"
            className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 hover:text-warmOrange transition shrink-0"
          >
            Open Fullscreen Map Explorer
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <BangladeshMap heightClass="h-[520px]" />
      </section>

      {/* Section 4 — Explore by Category */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700">
              {td('exploreByCategory')}
            </h2>
            <p className="text-sm text-charcoal/70 mt-1 max-w-2xl">
              {td('exploreByCategorySubtitle')}
            </p>
          </div>
          <Link
            to="/explore"
            className="inline-flex items-center gap-1 text-sm font-bold text-forest-700 hover:text-warmOrange"
          >
            {t('viewAll')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3.5">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              to={`/category/${cat.slug}`}
              className="group relative h-32 rounded-2xl overflow-hidden shadow-soft hover:shadow-card transition"
            >
              <SafeImage
                src={cat.coverImage}
                alt={localize(cat.name)}
                className="h-full w-full group-hover:scale-110 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/85 via-forest-900/30 to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 text-white">
                <p className="font-display font-bold text-sm leading-tight">
                  {localize(cat.name)}
                </p>
                <p className="text-[10px] text-white/75 mt-0.5">{cat.difficulty}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 5 — Popular Destinations */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700">
              {td('popularDestinations')}
            </h2>
            <p className="text-sm text-charcoal/70 mt-1">
              {td('popularDestinationsSubtitle')}
            </p>
          </div>
          <Link
            to="/places"
            className="inline-flex items-center gap-1 text-sm font-bold text-forest-700 hover:text-warmOrange"
          >
            {t('viewAll')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredPlaces.map((place) => (
            <DestinationCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* Section 6 — Explore by Division */}
      <section className="bg-forest-50/70 py-14 border-y border-forest-100">
        <div className="container mx-auto px-4">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-8">
            <div>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700">
                {td('exploreByDivision')}
              </h2>
              <p className="text-sm text-charcoal/70 mt-1">
                {td('exploreByDivisionSubtitle')}
              </p>
            </div>
            <Link
              to="/divisions"
              className="inline-flex items-center gap-1 text-sm font-bold text-forest-700 hover:text-warmOrange"
            >
              All 8 Divisions <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {divisions.map((div) => (
              <Link
                key={div.id}
                to={`/division/${div.slug}`}
                className="group rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden transition flex flex-col"
              >
                <div className="relative h-44 overflow-hidden">
                  <SafeImage
                    src={div.coverImage}
                    alt={localize(div.name)}
                    className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />
                  <span
                    className="absolute top-3 right-3 rounded-full px-2.5 py-1 text-[11px] font-bold text-white"
                    style={{ backgroundColor: div.color }}
                  >
                    {div.districtCount} {t('districts')}
                  </span>
                  <div className="absolute bottom-3 left-4 text-white">
                    <h3 className="font-display font-bold text-xl">{localize(div.name)}</h3>
                    <p className="text-xs text-white/80">{div.name.bn}</p>
                  </div>
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <p className="text-xs text-charcoal/75 line-clamp-2 flex-1">
                    {localize(div.shortDescription)}
                  </p>
                  <div className="mt-3 pt-3 border-t border-forest-50 flex items-center justify-between text-xs font-bold text-forest-700">
                    <span>{div.highlights[0]}</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Section 7 — Trending Places */}
      <section className="container mx-auto px-4">
        <div className="mb-7">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700">
            {td('trendingPlaces')}
          </h2>
          <p className="text-sm text-charcoal/70 mt-1">{td('trendingPlacesSubtitle')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trendingPlaces.map((place) => (
            <DestinationCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* Section 8 — Signature Travel Experiences */}
      <section className="container mx-auto px-4">
        <div className="mb-7">
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700">
            {td('travelExperiences')}
          </h2>
          <p className="text-sm text-charcoal/70 mt-1">{td('travelExperiencesSubtitle')}</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {EXPERIENCES.map((exp) => (
            <Link
              key={exp.title}
              to={exp.to}
              className="group relative h-72 rounded-3xl overflow-hidden shadow-soft hover:shadow-card transition"
            >
              <SafeImage
                src={exp.image}
                alt={exp.title}
                className="h-full w-full group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/90 via-forest-900/25 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 text-white">
                <h3 className="font-display font-bold text-lg leading-snug">{exp.title}</h3>
                <p className="text-xs text-white/80 mt-1">{exp.subtitle}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Section 9 — Plan Your Trip */}
      <section className="container mx-auto px-4">
        <div className="rounded-3xl bg-forest-700 text-white p-7 sm:p-10 shadow-card">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-warmOrange">
                Interactive Planner &amp; Budget Estimator
              </span>
              <h2 className="font-display font-bold text-2xl sm:text-3xl mt-1">
                {td('planYourTrip')}
              </h2>
              <p className="text-sm text-white/80 mt-1 max-w-2xl">{td('planYourTripSubtitle')}</p>
            </div>
            <Link
              to="/travel-planner"
              className="inline-flex items-center gap-2 rounded-2xl bg-warmOrange hover:bg-warmOrange-500 text-white font-bold px-5 py-3 text-sm transition shrink-0"
            >
              <Calendar className="h-4 w-4" />
              Open Travel Planner
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {TRIP_PLANS.map((plan) => {
              const Icon = plan.icon;
              return (
                <Link
                  key={plan.title}
                  to={`/travel-planner?type=${encodeURIComponent(plan.type)}`}
                  className="rounded-2xl bg-white/10 hover:bg-white/15 border border-white/15 p-5 transition flex items-start gap-4"
                >
                  <div className="h-10 w-10 rounded-xl bg-warmOrange/20 text-warmOrange flex items-center justify-center shrink-0">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-base">{plan.title}</h3>
                    <p className="text-xs text-white/75 mt-1">{plan.desc}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 10 — Travel Guide & Blog */}
      <section className="container mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
          <div>
            <h2 className="font-display font-bold text-2xl sm:text-3xl text-forest-700">
              {td('travelGuideBlog')}
            </h2>
            <p className="text-sm text-charcoal/70 mt-1">{td('travelGuideBlogSubtitle')}</p>
          </div>
          <Link
            to="/travel-guides"
            className="inline-flex items-center gap-1 text-sm font-bold text-forest-700 hover:text-warmOrange"
          >
            All Guides <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {travelGuides.map((guide) => (
            <Link
              key={guide.id}
              to={`/travel-guides/${guide.slug}`}
              className="group rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden transition flex flex-col"
            >
              <div className="h-48 overflow-hidden relative">
                <SafeImage
                  src={guide.coverImage}
                  alt={localize(guide.title)}
                  className="h-full w-full group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 rounded-full bg-white/95 text-forest-700 text-xs font-bold px-3 py-1">
                  {guide.category}
                </span>
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <h3 className="font-display font-bold text-lg text-forest-700 group-hover:text-forest-500 transition leading-snug">
                  {localize(guide.title)}
                </h3>
                <p className="text-sm text-charcoal/70 mt-2 line-clamp-2 flex-1">
                  {localize(guide.excerpt)}
                </p>
                <div className="mt-4 pt-3 border-t border-forest-50 flex items-center justify-between text-xs text-charcoal/60">
                  <span className="inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5 text-forest-500" />
                    {guide.readTime}
                  </span>
                  <span className="font-bold text-forest-700">{t('readMore')} →</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

