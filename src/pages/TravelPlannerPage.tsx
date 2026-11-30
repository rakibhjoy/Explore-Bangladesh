import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Plus,
  Trash2,
  Printer,
  Save,
  Wallet,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Route,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getAllPlaces } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { calculateTravelBudget, formatBdt, type BudgetInput } from '@/utils/budget';
import { calculateDistanceKm, estimateDrivingHours } from '@/utils/distance';
import { Breadcrumbs } from '@/components/ui/Breadcrumbs';
import { TouristMap } from '@/components/maps/TouristMap';
import type { SavedItinerary } from '@/types';

const TRAVEL_TYPES: SavedItinerary['travelType'][] = [
  'Solo',
  'Couple',
  'Family',
  'Friends',
  'Group',
  'Adventure',
  'Luxury',
  'Budget',
];

export const TravelPlannerPage: React.FC = () => {
  const { t } = useTranslation('common');
  const { localize } = useLanguage();
  const [searchParams] = useSearchParams();

  const customPlaces = useAppStore((s) => s.customPlaces);
  const itineraries = useAppStore((s) => s.itineraries);
  const addItinerary = useAppStore((s) => s.addItinerary);
  const deleteItinerary = useAppStore((s) => s.deleteItinerary);
  const quickPlannerIds = useAppStore((s) => s.quickAddPlaceToPlanner);
  const clearQuickPlanner = useAppStore((s) => s.clearQuickPlanner);

  const allPlaces = useMemo(() => getAllPlaces(customPlaces), [customPlaces]);

  useDocumentTitle('Interactive Bangladesh Travel Planner & Budget Calculator');

  const initialType = (TRAVEL_TYPES.includes(searchParams.get('type') as SavedItinerary['travelType'])
    ? searchParams.get('type')
    : 'Friends') as SavedItinerary['travelType'];

  const [tripTitle, setTripTitle] = useState('My Bangladesh Explorer Trip');
  const [travelType, setTravelType] = useState<SavedItinerary['travelType']>(initialType);
  const [startDate, setStartDate] = useState('2026-12-15');
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    quickPlannerIds.length > 0
      ? quickPlannerIds
      : ['ratargul-swamp-forest', 'jaflong', 'sreemangal-tea-gardens']
  );
  const [addPlaceId, setAddPlaceId] = useState(allPlaces[0]?.id || '');
  const [savedToast, setSavedToast] = useState(false);

  // Budget Calculator State
  const [budgetInput, setBudgetInput] = useState<BudgetInput>({
    people: 2,
    days: 3,
    transportType: 'train',
    accommodationType: 'midrange',
    foodStyle: 'standard',
    activitiesPerDayBdt: 600,
    miscBdt: 1500,
  });

  const budget = useMemo(() => calculateTravelBudget(budgetInput), [budgetInput]);

  const selectedPlaces = useMemo(
    () => selectedIds.map((id) => allPlaces.find((p) => p.id === id)).filter(Boolean) as typeof allPlaces,
    [selectedIds, allPlaces]
  );

  const totalRouteKm = useMemo(() => {
    let km = 0;
    for (let i = 1; i < selectedPlaces.length; i++) {
      km += calculateDistanceKm(
        selectedPlaces[i - 1].coordinates.lat,
        selectedPlaces[i - 1].coordinates.lng,
        selectedPlaces[i].coordinates.lat,
        selectedPlaces[i].coordinates.lng
      );
    }
    return Math.round(km * 10) / 10;
  }, [selectedPlaces]);

  const handleAddStop = () => {
    if (!addPlaceId || selectedIds.includes(addPlaceId)) return;
    setSelectedIds((prev) => [...prev, addPlaceId]);
  };

  const moveStop = (index: number, dir: -1 | 1) => {
    const next = index + dir;
    if (next < 0 || next >= selectedIds.length) return;
    const copy = [...selectedIds];
    [copy[index], copy[next]] = [copy[next], copy[index]];
    setSelectedIds(copy);
  };

  const removeStop = (id: string) => {
    setSelectedIds((prev) => prev.filter((x) => x !== id));
  };

  const handleSaveItinerary = () => {
    if (!tripTitle.trim() || selectedIds.length === 0) return;
    const perDay = Math.max(1, Math.ceil(selectedIds.length / Math.max(1, budgetInput.days)));
    const days = Array.from({ length: budgetInput.days }, (_, idx) => ({
      day: idx + 1,
      placeIds: selectedIds.slice(idx * perDay, (idx + 1) * perDay),
      notes: `Day ${idx + 1} stops`,
    })).filter((d) => d.placeIds.length > 0);

    addItinerary({
      id: `itin-${Date.now()}`,
      title: tripTitle.trim(),
      travelType,
      travelers: budgetInput.people,
      startDate,
      transportPreference: budgetInput.transportType,
      accommodationPreference: budgetInput.accommodationType,
      estimatedBudgetBdt: budget.total,
      days,
      createdAt: new Date().toISOString().slice(0, 10),
    });
    clearQuickPlanner();
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  return (
    <div className="container mx-auto px-4 py-8 space-y-10">
      <Breadcrumbs items={[{ label: 'Travel Planner & Budget Calculator' }]} />

      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="font-display font-bold text-3xl sm:text-4xl text-forest-700">
            Travel Planner &amp; Budget Calculator
          </h1>
          <p className="text-charcoal/70 mt-1.5 max-w-2xl">
            Build multi-day Bangladesh itineraries, visualize routes on the map, estimate travel costs in BDT, save locally, or print your plan.
          </p>
        </div>
        <div className="flex items-center gap-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-forest-200 bg-white hover:bg-forest-50 text-forest-700 font-bold px-4 py-2.5 text-sm transition"
          >
            <Printer className="h-4 w-4" /> Print Plan
          </button>
          <button
            type="button"
            onClick={handleSaveItinerary}
            className="inline-flex items-center gap-1.5 rounded-xl bg-forest-700 hover:bg-forest-600 text-white font-bold px-5 py-2.5 text-sm transition"
          >
            <Save className="h-4 w-4" /> {savedToast ? 'Saved!' : 'Save Itinerary'}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Itinerary Builder */}
        <div className="lg:col-span-7 space-y-6">
          <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-5">
            <h2 className="font-display font-bold text-xl text-forest-700 flex items-center gap-2">
              <Calendar className="h-5 w-5 text-forest-500" />
              1. Configure Itinerary
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Trip Name</label>
                <input
                  type="text"
                  value={tripTitle}
                  onChange={(e) => setTripTitle(e.target.value)}
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3.5 py-2 text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Start Date</label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal/65 mb-1.5">Travel Style</label>
              <div className="flex flex-wrap gap-1.5">
                {TRAVEL_TYPES.map((tp) => (
                  <button
                    key={tp}
                    type="button"
                    onClick={() => setTravelType(tp)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition ${
                      travelType === tp ? 'bg-forest-700 text-white' : 'bg-offwhite text-charcoal/75 hover:bg-forest-50'
                    }`}
                  >
                    {tp}
                  </button>
                ))}
              </div>
            </div>

            {/* Add Destination */}
            <div className="flex gap-2 pt-2 no-print">
              <select
                value={addPlaceId}
                onChange={(e) => setAddPlaceId(e.target.value)}
                aria-label="Select destination to add"
                className="flex-1 rounded-xl border border-forest-200 bg-offwhite px-3 py-2 text-sm outline-none"
              >
                {allPlaces.map((p) => (
                  <option key={p.id} value={p.id}>
                    {localize(p.name)} ({p.districtId})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleAddStop}
                className="inline-flex items-center gap-1 rounded-xl bg-warmOrange hover:bg-warmOrange-500 text-white font-bold px-4 py-2 text-sm transition"
              >
                <Plus className="h-4 w-4" /> Add Stop
              </button>
            </div>

            {/* Ordered Stops */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center justify-between text-xs text-charcoal/65">
                <span className="font-bold text-forest-700">
                  Selected Stops ({selectedPlaces.length})
                </span>
                {selectedPlaces.length > 1 && (
                  <span className="inline-flex items-center gap-1 font-semibold text-forest-600">
                    <Route className="h-3.5 w-3.5" /> ~{totalRouteKm} km • Est. {estimateDrivingHours(totalRouteKm)} drive
                  </span>
                )}
              </div>

              {selectedPlaces.map((place, idx) => (
                <div
                  key={place.id}
                  className="flex items-center justify-between gap-3 rounded-2xl bg-offwhite border border-forest-100 p-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="h-7 w-7 rounded-full bg-forest-700 text-white text-xs font-bold flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-forest-700 truncate">{localize(place.name)}</p>
                      <p className="text-xs text-charcoal/60 capitalize">
                        {place.districtId} • Suggested: {place.duration}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1 no-print">
                    <button
                      type="button"
                      onClick={() => moveStop(idx, -1)}
                      aria-label="Move stop up"
                      className="p-1.5 rounded-lg hover:bg-white text-charcoal/60"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveStop(idx, 1)}
                      aria-label="Move stop down"
                      className="p-1.5 rounded-lg hover:bg-white text-charcoal/60"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => removeStop(place.id)}
                      aria-label="Remove stop"
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Route Map */}
          {selectedPlaces.length > 0 && (
            <TouristMap
              center={selectedPlaces[0].coordinates}
              zoom={7}
              showRouteLine
              pins={selectedPlaces.map((p, i) => ({
                id: p.id,
                label: `${i + 1}. ${localize(p.name)}`,
                subtitle: p.districtId,
                lat: p.coordinates.lat,
                lng: p.coordinates.lng,
                highlight: i === 0,
              }))}
            />
          )}
        </div>

        {/* Right: Budget Calculator */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-5">
            <h2 className="font-display font-bold text-xl text-forest-700 flex items-center gap-2">
              <Wallet className="h-5 w-5 text-warmOrange" />
              2. Travel Budget Calculator (BDT)
            </h2>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Travelers</label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={budgetInput.people}
                  onChange={(e) =>
                    setBudgetInput((b) => ({ ...b, people: Math.max(1, Number(e.target.value)) }))
                  }
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Days</label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={budgetInput.days}
                  onChange={(e) =>
                    setBudgetInput((b) => ({ ...b, days: Math.max(1, Number(e.target.value)) }))
                  }
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Transport</label>
                <select
                  value={budgetInput.transportType}
                  onChange={(e) =>
                    setBudgetInput((b) => ({
                      ...b,
                      transportType: e.target.value as BudgetInput['transportType'],
                    }))
                  }
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2 outline-none"
                >
                  <option value="bus">Highway Bus</option>
                  <option value="train">Intercity Train</option>
                  <option value="launch">River Launch</option>
                  <option value="air">Domestic Flight</option>
                  <option value="private_car">Private Car / Microbus</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Accommodation</label>
                <select
                  value={budgetInput.accommodationType}
                  onChange={(e) =>
                    setBudgetInput((b) => ({
                      ...b,
                      accommodationType: e.target.value as BudgetInput['accommodationType'],
                    }))
                  }
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2 outline-none"
                >
                  <option value="budget">Budget Hotel / Homestay</option>
                  <option value="midrange">Mid-Range Hotel</option>
                  <option value="resort">Eco / Boutique Resort</option>
                  <option value="luxury">Luxury 5-Star Resort</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Food Tier</label>
                <select
                  value={budgetInput.foodStyle}
                  onChange={(e) =>
                    setBudgetInput((b) => ({
                      ...b,
                      foodStyle: e.target.value as BudgetInput['foodStyle'],
                    }))
                  }
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2 outline-none"
                >
                  <option value="local">Local Eateries</option>
                  <option value="standard">Standard Restaurants</option>
                  <option value="premium">Premium Dining</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal/65 mb-1">Activities / Day (BDT)</label>
                <input
                  type="number"
                  min={0}
                  step={100}
                  value={budgetInput.activitiesPerDayBdt}
                  onChange={(e) =>
                    setBudgetInput((b) => ({ ...b, activitiesPerDayBdt: Number(e.target.value) }))
                  }
                  className="w-full rounded-xl border border-forest-200 bg-offwhite px-3 py-2 outline-none"
                />
              </div>
            </div>

            {/* Breakdown */}
            <div className="rounded-2xl bg-forest-700 text-white p-5 space-y-2.5 text-sm">
              <div className="flex justify-between text-white/80">
                <span>Transportation</span>
                <span className="font-semibold text-white">{formatBdt(budget.transport)}</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Accommodation</span>
                <span className="font-semibold text-white">{formatBdt(budget.accommodation)}</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Food &amp; Dining</span>
                <span className="font-semibold text-white">{formatBdt(budget.food)}</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Activities &amp; Misc</span>
                <span className="font-semibold text-white">
                  {formatBdt(budget.activities + budget.misc)}
                </span>
              </div>
              <div className="pt-3 mt-2 border-t border-white/15 flex justify-between items-baseline">
                <span className="font-bold text-base">Total Estimate</span>
                <span className="font-display font-extrabold text-2xl text-warmOrange">
                  {formatBdt(budget.total)}
                </span>
              </div>
              <div className="flex justify-between text-xs text-emerald-200">
                <span>Estimated Per Person</span>
                <span className="font-bold">{formatBdt(budget.perPerson)}</span>
              </div>
            </div>

            <div className="rounded-2xl bg-amber-50 border border-amber-200 p-3 text-xs text-amber-900 flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{t('priceDisclaimer')}</span>
            </div>
          </div>

          {/* Saved Itineraries */}
          <div className="rounded-3xl bg-white border border-forest-100 p-6 shadow-soft space-y-4 no-print">
            <h3 className="font-display font-bold text-lg text-forest-700">
              Saved Itineraries ({itineraries.length})
            </h3>
            {itineraries.length > 0 ? (
              <div className="space-y-3">
                {itineraries.map((itin) => (
                  <div
                    key={itin.id}
                    className="rounded-2xl bg-offwhite p-4 flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="font-bold text-sm text-forest-700">{itin.title}</p>
                      <p className="text-xs text-charcoal/65 mt-0.5">
                        {itin.travelType} • {itin.travelers} travelers • Est. {formatBdt(itin.estimatedBudgetBdt)}
                      </p>
                      <p className="text-[11px] text-charcoal/50 mt-0.5">
                        Start: {itin.startDate} • {itin.days.length} day(s)
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => deleteItinerary(itin.id)}
                      aria-label="Delete itinerary"
                      className="p-1.5 rounded-lg hover:bg-rose-50 text-rose-500"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-charcoal/60">No saved itineraries yet.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

