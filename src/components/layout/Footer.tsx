import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Globe, MapPin, ShieldCheck } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/hooks/useLanguage';
import { divisions } from '@/services/dataService';
import type { Language } from '@/types';

export const Footer: React.FC = () => {
  const { t } = useTranslation('navigation');
  const { t: tc } = useTranslation('common');
  const { language, setLanguage, localize } = useLanguage();

  return (
    <footer className="bg-forest-800 text-white/90 mt-16 pb-20 md:pb-10 no-print">
      <div className="container mx-auto px-4 pt-14 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand Column */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-10 w-10 rounded-xl bg-forest-600 flex items-center justify-center">
                <Compass className="h-6 w-6 text-warmOrange" />
              </div>
              <div>
                <span className="block font-display font-bold text-lg text-white">
                  {tc('brand')}
                </span>
                <span className="block text-xs text-forest-200">{tc('tagline')}</span>
              </div>
            </Link>
            <p className="text-sm text-white/75 leading-relaxed">{t('footerAbout')}</p>
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs text-emerald-200">
              <ShieldCheck className="h-3.5 w-3.5" />
              OpenStreetMap &amp; geoBoundaries Powered
            </div>
          </div>

          {/* Explore Divisions */}
          <div>
            <h3 className="font-display font-bold text-white mb-4">{t('divisions')}</h3>
            <ul className="grid grid-cols-2 gap-2 text-sm text-white/75">
              {divisions.map((div) => (
                <li key={div.id}>
                  <Link
                    to={`/division/${div.slug}`}
                    className="hover:text-warmOrange transition inline-flex items-center gap-1"
                  >
                    <MapPin className="h-3 w-3 text-forest-300" />
                    {localize(div.name)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Discover */}
          <div>
            <h3 className="font-display font-bold text-white mb-4">{t('discover')}</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li><Link to="/map" className="hover:text-warmOrange transition">{t('map')}</Link></li>
              <li><Link to="/districts" className="hover:text-warmOrange transition">{t('districts')}</Link></li>
              <li><Link to="/upazilas" className="hover:text-warmOrange transition">{t('upazilas')}</Link></li>
              <li><Link to="/travel-planner" className="hover:text-warmOrange transition">{t('planner')}</Link></li>
              <li><Link to="/hotels" className="hover:text-warmOrange transition">{t('hotels')}</Link></li>
              <li><Link to="/food" className="hover:text-warmOrange transition">{t('food')}</Link></li>
              <li><Link to="/travel-guides" className="hover:text-warmOrange transition">{t('guides')}</Link></li>
            </ul>
          </div>

          {/* Community & Language */}
          <div className="space-y-4">
            <h3 className="font-display font-bold text-white mb-4">{t('community')}</h3>
            <ul className="space-y-2 text-sm text-white/75">
              <li><Link to="/about" className="hover:text-warmOrange transition">{t('about')}</Link></li>
              <li><Link to="/contact" className="hover:text-warmOrange transition">{t('contact')}</Link></li>
              <li><Link to="/admin" className="hover:text-warmOrange transition">{t('submitDestination')}</Link></li>
              <li><Link to="/travel-guides/chittagong-hill-tracts-responsible-travel" className="hover:text-warmOrange transition">{t('travelSafety')}</Link></li>
            </ul>
            <div className="pt-2">
              <p className="text-xs font-semibold text-forest-200 mb-2 flex items-center gap-1.5">
                <Globe className="h-3.5 w-3.5" /> {t('language')}
              </p>
              <div className="flex items-center gap-2">
                {(['bn', 'en', 'hi'] as Language[]).map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setLanguage(code)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition ${
                      language === code
                        ? 'bg-warmOrange text-white'
                        : 'bg-white/10 text-white/80 hover:bg-white/20'
                    }`}
                  >
                    {code === 'bn' ? 'বাংলা' : code === 'hi' ? 'हिन्दी' : 'English'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>&copy; {new Date().getFullYear()} {t('copyright')}</p>
          <p>{tc('demoDataNotice')}</p>
        </div>
      </div>
    </footer>
  );
};

