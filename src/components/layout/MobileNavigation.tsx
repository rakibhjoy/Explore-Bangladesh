import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, Compass, Map as MapIcon, Calendar, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { cn } from '@/utils/cn';

export const MobileNavigation: React.FC = () => {
  const { t } = useTranslation('navigation');

  const items = [
    { to: '/', icon: Home, label: t('home'), end: true },
    { to: '/explore', icon: Compass, label: t('explore') },
    { to: '/map', icon: MapIcon, label: t('map') },
    { to: '/travel-planner', icon: Calendar, label: t('planner') },
    { to: '/wishlist', icon: Heart, label: t('wishlist') },
  ];

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-forest-100 shadow-float no-print"
    >
      <div className="grid grid-cols-5 h-16">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition',
                  isActive ? 'text-forest-700' : 'text-charcoal/55'
                )
              }
            >
              <Icon className="h-5 w-5" />
              <span className="truncate max-w-[64px]">{item.label}</span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
};

