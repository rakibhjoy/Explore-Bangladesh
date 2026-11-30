import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Globe, Map as MapIcon, ShieldCheck } from 'lucide-react';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const AboutPage: React.FC = () => {
  useDocumentTitle('About Explore Bangladesh');

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-8">
      <Breadcrumbs items={[{ label: 'About' }]} />

      <div className="rounded-3xl bg-forest-700 text-white p-8 sm:p-10 shadow-card space-y-4">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-warmOrange-200">
          <Compass className="h-3.5 w-3.5" /> National Digital Tourism Ecosystem
        </span>
        <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
          About Explore Bangladesh
        </h1>
        <p className="text-white/85 leading-relaxed">
          Explore Bangladesh is designed to help local and international travelers discover every corner of Bangladesh—across all 8 divisions, 64 districts, upazilas, heritage monuments, natural wonders, local food, and responsible travel routes.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-2">
          <MapIcon className="h-7 w-7 text-forest-500" />
          <h2 className="font-display font-bold text-lg text-forest-700">Open GIS Data</h2>
          <p className="text-sm text-charcoal/75">
            Powered by Leaflet, OpenStreetMap, MapLibre GL, and geoBoundaries ADM2 district polygons for authentic geographical navigation.
          </p>
        </div>
        <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-2">
          <Globe className="h-7 w-7 text-warmOrange" />
          <h2 className="font-display font-bold text-lg text-forest-700">Trilingual Experience</h2>
          <p className="text-sm text-charcoal/75">
            Built natively for Bengali (বাংলা), English, and Hindi (हिन्दी) travelers with instant language switching.
          </p>
        </div>
        <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-2">
          <ShieldCheck className="h-7 w-7 text-emerald-600" />
          <h2 className="font-display font-bold text-lg text-forest-700">Data Integrity</h2>
          <p className="text-sm text-charcoal/75">
            Every destination displays a verification badge and clear disclaimers—we never fabricate live weather, prices, or booking availability.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link to="/map" className="rounded-xl bg-forest-700 text-white font-bold px-5 py-3 text-sm">
          Explore Interactive Map
        </Link>
        <Link to="/contact" className="rounded-xl border border-forest-200 bg-white text-forest-700 font-bold px-5 py-3 text-sm">
          Contact Us
        </Link>
      </div>
    </div>
  );
};

