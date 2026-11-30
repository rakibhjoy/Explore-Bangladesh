import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { BookOpen, Calendar, ArrowLeft, MapPin } from 'lucide-react';
import { travelGuides, getDistrictById } from '@/services/dataService';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { SafeImage } from '@/components/ui/SafeImage';

export const TravelGuidesPage: React.FC = () => {
  const { localize } = useLanguage();
  useDocumentTitle('Bangladesh Travel Guides & Stories');

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Travel Guides' }]} />
      <div>
        <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
          Bangladesh Travel Guides &amp; Itineraries
        </h1>
        <p className="text-charcoal/70 mt-2 max-w-2xl">
          Practical seasonal planning, regional itineraries, and responsible travel advice across Bangladesh.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {travelGuides.map((guide) => (
          <Link
            key={guide.id}
            to={`/travel-guides/${guide.slug}`}
            className="group rounded-3xl bg-white border border-forest-100 shadow-soft hover:shadow-card overflow-hidden flex flex-col transition"
          >
            <div className="h-52 relative overflow-hidden">
              <SafeImage
                src={guide.coverImage}
                alt={localize(guide.title)}
                className="h-full w-full group-hover:scale-105 transition-transform duration-500"
              />
              <span className="absolute top-3 left-3 rounded-full bg-white/95 text-forest-700 px-3 py-1 text-xs font-bold">
                {guide.category}
              </span>
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <h2 className="font-display font-bold text-xl text-forest-700 group-hover:text-forest-500 transition">
                {localize(guide.title)}
              </h2>
              <p className="text-sm text-charcoal/75 mt-2 flex-1">{localize(guide.excerpt)}</p>
              <div className="mt-4 pt-3 border-t border-forest-50 flex items-center justify-between text-xs text-charcoal/60">
                <span className="inline-flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-forest-500" /> {guide.readTime}
                </span>
                <span>{guide.publishedDate}</span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const TravelGuideDetailPage: React.FC = () => {
  const { slug = '' } = useParams();
  const { localize } = useLanguage();
  const guide = travelGuides.find((g) => g.slug === slug);

  useDocumentTitle(guide ? guide.title.en : 'Travel Guide');

  if (!guide) {
    return (
      <div className="container mx-auto px-4 py-16 text-center">
        <h1 className="font-display font-bold text-2xl text-forest-700">Guide not found</h1>
        <Link to="/travel-guides" className="mt-4 inline-block text-forest-600 underline">
          Back to Travel Guides
        </Link>
      </div>
    );
  }

  return (
    <article className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      <Breadcrumbs
        items={[
          { label: 'Travel Guides', to: '/travel-guides' },
          { label: localize(guide.title) },
        ]}
      />

      <span className="inline-block rounded-full bg-forest-50 text-forest-700 px-3 py-1 text-xs font-bold">
        {guide.category}
      </span>
      <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-forest-700 leading-tight">
        {localize(guide.title)}
      </h1>

      <div className="flex items-center gap-4 text-xs text-charcoal/65">
        <span>By {guide.author}</span>
        <span className="inline-flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" /> {guide.publishedDate}
        </span>
        <span>{guide.readTime}</span>
      </div>

      <div className="h-72 sm:h-96 rounded-3xl overflow-hidden shadow-card">
        <SafeImage src={guide.coverImage} alt={localize(guide.title)} className="h-full w-full" />
      </div>

      <div className="rounded-3xl bg-white border border-forest-100 p-6 sm:p-8 shadow-soft space-y-5 text-charcoal/85 leading-relaxed">
        <p className="text-lg font-medium text-forest-700">{localize(guide.excerpt)}</p>
        {guide.content.map((para, idx) => (
          <p key={idx}>{para}</p>
        ))}

        {guide.relatedDistrictIds.length > 0 && (
          <div className="pt-5 border-t border-forest-100">
            <h3 className="font-bold text-sm text-forest-700 mb-3">Related Districts</h3>
            <div className="flex flex-wrap gap-2">
              {guide.relatedDistrictIds.map((id) => {
                const dist = getDistrictById(id);
                if (!dist) return null;
                return (
                  <Link
                    key={id}
                    to={`/district/${dist.slug}`}
                    className="inline-flex items-center gap-1 rounded-full bg-forest-50 hover:bg-forest-100 text-forest-700 px-3.5 py-1.5 text-xs font-semibold transition"
                  >
                    <MapPin className="h-3.5 w-3.5" /> {localize(dist.name)}
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <Link
        to="/travel-guides"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-forest-700 hover:text-warmOrange"
      >
        <ArrowLeft className="h-4 w-4" /> Back to All Guides
      </Link>
    </article>
  );
};

