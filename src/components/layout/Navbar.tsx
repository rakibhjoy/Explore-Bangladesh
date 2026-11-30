import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Compass,
  Heart,
  Menu,
  User,
  X,
  Globe,
  Shield,
  Map as MapIcon,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '@/hooks/useLanguage';
import { useAppStore } from '@/store/useAppStore';
import { GlobalSearch } from '@/components/search/GlobalSearch';
import type { Language } from '@/types';
import { cn } from '@/utils/cn';

const LANGUAGES: Array<{ code: Language; label: string; native: string }> = [
  { code: 'bn', label: 'BN', native: 'বাংলা' },
  { code: 'en', label: 'EN', native: 'English' },
  { code: 'hi', label: 'HI', native: 'हिन्दी' },
];

export const Navbar: React.FC = () => {
  const { t } = useTranslation('navigation');
  const { t: tc } = useTranslation('common');
  const { language, setLanguage } = useLanguage();
  const wishlistCount = useAppStore((s) => s.wishlistIds.length);
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t('home'), end: true },
    { to: '/explore', label: t('explore') },
    { to: '/map', label: t('map') },
    { to: '/travel-planner', label: t('planner') },
    { to: '/hotels', label: t('hotels') },
    { to: '/food', label: t('food') },
    { to: '/travel-guides', label: t('guides') },
  ];

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-forest-100 no-print">
      <div className="container mx-auto px-3 sm:px-4 h-16 flex items-center justify-between gap-2 sm:gap-3">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0 min-w-0 group">
          <div className="h-8 w-8 sm:h-9 sm:w-9 rounded-xl bg-forest-700 text-white flex items-center justify-center shadow-soft group-hover:bg-forest-600 transition shrink-0">
            <Compass className="h-4 w-4 sm:h-5 sm:w-5 text-warmOrange" />
          </div>
          <div className="leading-tight min-w-0">
            <span className="block font-display font-bold text-sm sm:text-base text-forest-700 truncate">
              {tc('brand')}
            </span>
            <span className="hidden sm:block text-[10px] font-medium text-forest-500">
              64 Districts • 8 Divisions
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-0.5 xl:gap-1">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                cn(
                  'px-2.5 xl:px-3 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition',
                  isActive
                    ? 'bg-forest-50 text-forest-700 font-semibold'
                    : 'text-charcoal/80 hover:text-forest-700 hover:bg-offwhite'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Compact Search */}
        <div className="hidden xl:block flex-1 max-w-[210px]">
          <GlobalSearch variant="navbar" />
        </div>

        {/* Right Controls */}
        <div className="flex items-center gap-1 sm:gap-2 shrink-0">
          {/* Language Switcher */}
          <div
            className="inline-flex items-center rounded-xl border border-forest-200 bg-offwhite p-0.5"
            role="group"
            aria-label={t('language')}
          >
            <Globe className="h-3.5 w-3.5 text-forest-600 ml-1.5 mr-1 hidden sm:block" />
            {LANGUAGES.map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => setLanguage(item.code)}
                title={item.native}
                className={cn(
                  'px-1.5 sm:px-2 py-1 rounded-lg text-[11px] sm:text-xs font-semibold transition',
                  language === item.code
                    ? 'bg-forest-700 text-white'
                    : 'text-charcoal/70 hover:text-forest-700'
                )}
              >
                {item.code === 'bn' ? 'বাং' : item.code === 'hi' ? 'हिं' : 'EN'}
              </button>
            ))}
          </div>

          <Link
            to="/wishlist"
            aria-label={t('wishlist')}
            className="relative p-1.5 sm:p-2 rounded-xl border border-forest-100 bg-white hover:bg-forest-50 text-forest-700 transition"
          >
            <Heart className="h-4 w-4" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 h-4 min-w-[16px] px-1 rounded-full bg-warmOrange text-white text-[10px] font-bold flex items-center justify-center">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/profile"
            aria-label={t('profile')}
            className="hidden sm:inline-flex p-2 rounded-xl border border-forest-100 bg-white hover:bg-forest-50 text-forest-700 transition"
          >
            <User className="h-4 w-4" />
          </Link>

          <Link
            to="/admin"
            aria-label={t('admin')}
            title={t('admin')}
            className="hidden md:inline-flex p-2 rounded-xl border border-forest-100 bg-white hover:bg-forest-50 text-forest-700 transition"
          >
            <Shield className="h-4 w-4" />
          </Link>

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden p-1.5 sm:p-2 rounded-xl border border-forest-200 bg-white text-forest-700"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-forest-100 bg-white px-3 sm:px-4 py-4 space-y-3 shadow-card">
          <GlobalSearch variant="navbar" onResultSelect={() => setMobileOpen(false)} />
          <div className="grid grid-cols-2 gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className="px-3 py-2.5 rounded-xl bg-offwhite hover:bg-forest-50 text-sm font-semibold text-forest-700"
              >
                {link.label}
              </Link>
            ))}
            <Link
              to="/divisions"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-offwhite hover:bg-forest-50 text-sm font-semibold text-forest-700"
            >
              {t('divisions')}
            </Link>
            <Link
              to="/districts"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-offwhite hover:bg-forest-50 text-sm font-semibold text-forest-700"
            >
              {t('districts')}
            </Link>
            <Link
              to="/about"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-offwhite hover:bg-forest-50 text-sm font-semibold text-forest-700"
            >
              {t('about')}
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileOpen(false)}
              className="px-3 py-2.5 rounded-xl bg-forest-700 text-white text-sm font-semibold inline-flex items-center gap-1.5"
            >
              <Shield className="h-4 w-4" />
              {t('admin')}
            </Link>
          </div>
          <Link
            to="/map"
            onClick={() => setMobileOpen(false)}
            className="w-full py-2.5 rounded-xl bg-warmOrange text-white font-semibold text-sm flex items-center justify-center gap-2"
          >
            <MapIcon className="h-4 w-4" />
            {t('map')}
          </Link>
        </div>
      )}
    </header>
  );
};

