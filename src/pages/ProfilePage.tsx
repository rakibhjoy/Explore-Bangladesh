import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, MapPin, Heart, Calendar, CheckCircle2 } from 'lucide-react';
import { districts } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';

export const ProfilePage: React.FC = () => {
  const { localize } = useLanguage();
  const userProfile = useAppStore((s) => s.userProfile);
  const updateUserProfile = useAppStore((s) => s.updateUserProfile);
  const wishlistIds = useAppStore((s) => s.wishlistIds);
  const itineraries = useAppStore((s) => s.itineraries);

  const [name, setName] = useState(userProfile.name);
  const [homeCity, setHomeCity] = useState(userProfile.homeCity);
  const [saved, setSaved] = useState(false);

  useDocumentTitle('Traveler Profile');

  const visitedCount = userProfile.visitedDistrictIds.length;
  const progressPct = Math.round((visitedCount / 64) * 100);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateUserProfile({ name: name.trim() || 'Traveler', homeCity: homeCity.trim() || 'Dhaka' });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
      <Breadcrumbs items={[{ label: 'Traveler Profile' }]} />

      <div className="rounded-3xl bg-forest-700 text-white p-7 sm:p-9 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-white/15 flex items-center justify-center">
            <User className="h-8 w-8 text-warmOrange" />
          </div>
          <div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl">{userProfile.name}</h1>
            <p className="text-sm text-white/80">
              {userProfile.homeCity} • Local Profile (Auth-ready)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-center">
          <div className="rounded-2xl bg-white/10 px-4 py-2.5">
            <p className="font-display font-extrabold text-2xl text-warmOrange">{visitedCount}/64</p>
            <p className="text-[11px] text-white/80">Districts</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-2.5">
            <p className="font-display font-extrabold text-2xl">{wishlistIds.length}</p>
            <p className="text-[11px] text-white/80">Saved</p>
          </div>
          <div className="rounded-2xl bg-white/10 px-4 py-2.5">
            <p className="font-display font-extrabold text-2xl">{itineraries.length}</p>
            <p className="text-[11px] text-white/80">Plans</p>
          </div>
        </div>
      </div>

      {/* 64 District Challenge Progress */}
      <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display font-bold text-xl text-forest-700 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-forest-500" />
            64 Districts Travel Tracker
          </h2>
          <span className="text-sm font-bold text-forest-700">{progressPct}% of Bangladesh</span>
        </div>
        <div className="h-3 rounded-full bg-forest-100 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-forest-500 to-warmOrange rounded-full transition-all"
            style={{ width: `${Math.max(4, progressPct)}%` }}
          />
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          {userProfile.visitedDistrictIds.map((id) => {
            const d = districts.find((x) => x.id === id);
            if (!d) return null;
            return (
              <Link
                key={id}
                to={`/district/${d.slug}`}
                className="inline-flex items-center gap-1 rounded-full bg-forest-50 text-forest-700 px-3 py-1 text-xs font-semibold"
              >
                <MapPin className="h-3 w-3" /> {localize(d.name)}
              </Link>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <form
          onSubmit={handleSave}
          className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-4"
        >
          <h2 className="font-display font-bold text-lg text-forest-700">Profile Settings</h2>
          <div>
            <label className="block text-xs font-bold text-charcoal/65 mb-1">Display Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-charcoal/65 mb-1">Home City</label>
            <input
              type="text"
              value={homeCity}
              onChange={(e) => setHomeCity(e.target.value)}
              className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2 text-sm outline-none"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold px-5 py-2.5 text-sm transition"
          >
            {saved ? 'Profile Saved!' : 'Save Profile'}
          </button>
        </form>

        <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-4">
          <h2 className="font-display font-bold text-lg text-forest-700">Quick Shortcuts</h2>
          <div className="space-y-2.5">
            <Link
              to="/wishlist"
              className="flex items-center justify-between rounded-2xl bg-offwhite p-4 hover:bg-forest-50 transition"
            >
              <span className="font-bold text-sm text-forest-700 inline-flex items-center gap-2">
                <Heart className="h-4 w-4 text-rose-500" /> View Saved Wishlist
              </span>
              <span className="text-xs font-bold text-forest-600">{wishlistIds.length} places →</span>
            </Link>
            <Link
              to="/travel-planner"
              className="flex items-center justify-between rounded-2xl bg-offwhite p-4 hover:bg-forest-50 transition"
            >
              <span className="font-bold text-sm text-forest-700 inline-flex items-center gap-2">
                <Calendar className="h-4 w-4 text-forest-500" /> Manage Saved Itineraries
              </span>
              <span className="text-xs font-bold text-forest-600">{itineraries.length} plans →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

