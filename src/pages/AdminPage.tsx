import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Shield,
  Plus,
  Trash2,
  MapPin,
  Layers,
  CheckCircle2,
  Building2,
  UtensilsCrossed,
} from 'lucide-react';
import {
  categories,
  districts,
  divisions,
  foods,
  getAllPlaces,
  hotels,
  upazilas,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { VerificationBadge } from '@/components/ui/VerificationBadge';
import { toSlug } from '@/utils/cn';
import type { VerificationStatus } from '@/types';

const placeSchema = z.object({
  nameEn: z.string().min(2, 'English name is required'),
  nameBn: z.string().min(2, 'Bengali name is required'),
  divisionId: z.string().min(1),
  districtId: z.string().min(1),
  categoryId: z.string().min(1),
  lat: z.coerce.number().min(20).max(27),
  lng: z.coerce.number().min(87).max(93),
  shortDescription: z.string().min(10, 'Short description must be at least 10 characters'),
  bestTimeToVisit: z.string().min(3),
  imageUrl: z.string().url('Must be a valid image URL'),
  verificationStatus: z.enum([
    'verified',
    'needs_verification',
    'community_submitted',
    'official_source',
    'updated_recently',
  ]),
});

type PlaceFormValues = z.infer<typeof placeSchema>;

export const AdminPage: React.FC = () => {
  useDocumentTitle('Admin Dashboard — Explore Bangladesh');

  const customPlaces = useAppStore((s) => s.customPlaces);
  const addCustomPlace = useAppStore((s) => s.addCustomPlace);
  const deleteCustomPlace = useAppStore((s) => s.deleteCustomPlace);
  const reviews = useAppStore((s) => s.reviews);

  const allPlaces = useMemo(() => getAllPlaces(customPlaces), [customPlaces]);
  const [activeTab, setActiveTab] = useState<'overview' | 'places' | 'add' | 'verification'>('overview');
  const [createdMsg, setCreatedMsg] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<PlaceFormValues>({
    resolver: zodResolver(placeSchema),
    defaultValues: {
      divisionId: 'sylhet',
      districtId: 'sylhet',
      categoryId: 'rivers',
      lat: 24.8949,
      lng: 91.8687,
      bestTimeToVisit: 'October to March',
      imageUrl: 'https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1200&q=80',
      verificationStatus: 'community_submitted',
    },
  });

  const divisionChartData = useMemo(() => {
    return divisions.map((div) => ({
      name: div.name.en,
      districts: div.districtCount,
      places: allPlaces.filter((p) => p.divisionId === div.id).length,
    }));
  }, [allPlaces]);

  const onSubmit = (values: PlaceFormValues) => {
    const slug = `${toSlug(values.nameEn)}-${Date.now().toString().slice(-4)}`;
    addCustomPlace({
      id: slug,
      slug,
      name: { en: values.nameEn, bn: values.nameBn },
      categoryId: values.categoryId,
      divisionId: values.divisionId,
      districtId: values.districtId,
      coordinates: { lat: values.lat, lng: values.lng },
      shortDescription: { en: values.shortDescription, bn: values.shortDescription },
      description: { en: values.shortDescription, bn: values.shortDescription },
      bestTimeToVisit: values.bestTimeToVisit,
      duration: 'Half Day',
      difficulty: 'Easy',
      accessibility: 'Information not available yet.',
      safetyInfo: 'Follow local travel guidelines.',
      photographyInfo: 'Best during golden hour.',
      facilities: ['Local Transport'],
      transportation: 'Accessible via district town.',
      accommodationTips: 'Hotels available in nearest district headquarters.',
      foodTips: 'Try local regional specialties.',
      images: [
        {
          url: values.imageUrl,
          caption: values.nameEn,
          attribution: 'Community / Admin Submission',
        },
      ],
      verificationStatus: values.verificationStatus as VerificationStatus,
      source: 'Admin Dashboard Local Entry',
      lastUpdated: new Date().toISOString().slice(0, 10),
      isMockDemo: true,
    });
    reset();
    setCreatedMsg(true);
    setTimeout(() => setCreatedMsg(false), 3000);
    setActiveTab('places');
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-8">
      <Breadcrumbs items={[{ label: 'Admin Dashboard' }]} />

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-forest-500">
            <Shield className="h-4 w-4" /> Content Management &amp; Verification (Demo CRUD)
          </span>
          <h1 className="font-display font-bold text-3xl text-forest-700 mt-1">
            Explore Bangladesh Admin
          </h1>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {[
            { id: 'overview', label: 'Overview & Analytics' },
            { id: 'places', label: `Places (${allPlaces.length})` },
            { id: 'add', label: '+ Add Destination' },
            { id: 'verification', label: 'Verification Queue' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
                activeTab === tab.id
                  ? 'bg-forest-700 text-white'
                  : 'bg-white border border-forest-100 text-charcoal hover:bg-forest-50'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {createdMsg && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800">
          New tourist destination added and immediately live across Search, Map, and Explore!
        </div>
      )}

      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              { label: 'Divisions', value: divisions.length, icon: Layers },
              { label: 'Districts', value: districts.length, icon: MapPin },
              { label: 'Upazilas', value: upazilas.length, icon: MapPin },
              { label: 'Tourist Places', value: allPlaces.length, icon: CheckCircle2 },
              { label: 'Hotels (Demo)', value: hotels.length, icon: Building2 },
              { label: 'Foods', value: foods.length, icon: UtensilsCrossed },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white border border-forest-100 p-4 shadow-soft"
                >
                  <Icon className="h-5 w-5 text-forest-500 mb-2" />
                  <p className="font-display font-extrabold text-2xl text-forest-700">{stat.value}</p>
                  <p className="text-xs text-charcoal/60">{stat.label}</p>
                </div>
              );
            })}
          </div>

          <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft">
            <h2 className="font-display font-bold text-lg text-forest-700 mb-4">
              Districts &amp; Curated Places by Division
            </h2>
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={divisionChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5ece8" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="districts" name="Districts" fill="#123B2A" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="places" name="Featured Places" fill="#F49B38" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft text-sm text-charcoal/75">
            <p className="font-bold text-forest-700 mb-1">Community Reviews ({reviews.length})</p>
            <p>
              All admin additions and traveler reviews are currently stored in local storage for instant frontend demonstration and designed with a clean service layer ready for Supabase or Firebase integration.
            </p>
          </div>
        </div>
      )}

      {activeTab === 'places' && (
        <div className="rounded-3xl bg-white border border-forest-100 shadow-soft overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-offwhite border-b border-forest-100 text-xs uppercase text-charcoal/60">
              <tr>
                <th className="px-4 py-3">Destination</th>
                <th className="px-4 py-3">District</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest-50">
              {allPlaces.map((place) => {
                const isCustom = customPlaces.some((c) => c.id === place.id);
                return (
                  <tr key={place.id} className="hover:bg-offwhite/60">
                    <td className="px-4 py-3 font-semibold text-forest-700">
                      {place.name.en}
                      <span className="block text-xs text-charcoal/55 font-normal">{place.name.bn}</span>
                    </td>
                    <td className="px-4 py-3 capitalize">{place.districtId}</td>
                    <td className="px-4 py-3 capitalize">{place.categoryId}</td>
                    <td className="px-4 py-3">
                      <VerificationBadge status={place.verificationStatus} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      {isCustom ? (
                        <button
                          type="button"
                          onClick={() => deleteCustomPlace(place.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" /> Delete
                        </button>
                      ) : (
                        <span className="text-xs text-charcoal/45">Core Dataset</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {activeTab === 'add' && (
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="rounded-3xl bg-white border border-forest-100 p-6 sm:p-8 shadow-soft max-w-3xl space-y-5"
        >
          <h2 className="font-display font-bold text-xl text-forest-700 flex items-center gap-2">
            <Plus className="h-5 w-5 text-warmOrange" /> Add New Tourist Destination
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">English Name</label>
              <input
                {...register('nameEn')}
                placeholder="e.g., Birisiri Ceramic Hills"
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
              />
              {errors.nameEn && <p className="text-xs text-rose-600 mt-1">{errors.nameEn.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">Bengali Name (বাংলা)</label>
              <input
                {...register('nameBn')}
                placeholder="যেমন: বিরিশিরি চীনামাটির পাহাড়"
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
              />
              {errors.nameBn && <p className="text-xs text-rose-600 mt-1">{errors.nameBn.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">Division</label>
              <select
                {...register('divisionId')}
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2.5 text-sm outline-none"
              >
                {divisions.map((d) => (
                  <option key={d.id} value={d.id}>{d.name.en}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">District</label>
              <select
                {...register('districtId')}
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2.5 text-sm outline-none"
              >
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>{d.name.en}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">Category</label>
              <select
                {...register('categoryId')}
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2.5 text-sm outline-none"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name.en}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">Verification Status</label>
              <select
                {...register('verificationStatus')}
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2.5 text-sm outline-none"
              >
                <option value="verified">Verified</option>
                <option value="community_submitted">Community Submitted</option>
                <option value="needs_verification">Needs Verification</option>
                <option value="official_source">Official Source</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">Latitude (20–27)</label>
              <input
                type="number"
                step="0.0001"
                {...register('lat')}
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
              />
              {errors.lat && <p className="text-xs text-rose-600 mt-1">{errors.lat.message}</p>}
            </div>
            <div>
              <label className="block text-xs font-bold text-forest-700 mb-1">Longitude (87–93)</label>
              <input
                type="number"
                step="0.0001"
                {...register('lng')}
                className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
              />
              {errors.lng && <p className="text-xs text-rose-600 mt-1">{errors.lng.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-700 mb-1">Cover Image URL</label>
            <input
              {...register('imageUrl')}
              className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
            />
            {errors.imageUrl && <p className="text-xs text-rose-600 mt-1">{errors.imageUrl.message}</p>}
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-700 mb-1">Best Time to Visit</label>
            <input
              {...register('bestTimeToVisit')}
              className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-forest-700 mb-1">Description</label>
            <textarea
              rows={3}
              {...register('shortDescription')}
              placeholder="Write a concise, accurate description..."
              className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2.5 text-sm outline-none"
            />
            {errors.shortDescription && (
              <p className="text-xs text-rose-600 mt-1">{errors.shortDescription.message}</p>
            )}
          </div>

          <button
            type="submit"
            className="rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold px-6 py-3 text-sm transition"
          >
            Save Destination
          </button>
        </form>
      )}

      {activeTab === 'verification' && (
        <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-4">
          <h2 className="font-display font-bold text-xl text-forest-700">Data Quality &amp; Verification Status</h2>
          <p className="text-sm text-charcoal/70">
            All 64 districts and featured attractions carry transparent source attribution and verification badges.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="rounded-2xl bg-forest-50 p-4">
              <p className="font-bold text-forest-700 text-xl">
                {allPlaces.filter((p) => p.verificationStatus === 'verified').length}
              </p>
              <p className="text-xs text-charcoal/70">Verified Places</p>
            </div>
            <div className="rounded-2xl bg-amber-50 p-4">
              <p className="font-bold text-amber-800 text-xl">
                {allPlaces.filter((p) => p.verificationStatus === 'community_submitted').length}
              </p>
              <p className="text-xs text-charcoal/70">Community Submitted</p>
            </div>
            <div className="rounded-2xl bg-orange-50 p-4">
              <p className="font-bold text-orange-800 text-xl">{hotels.length}</p>
              <p className="text-xs text-charcoal/70">Demo Directory Accommodations (Needs Live Verification)</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

