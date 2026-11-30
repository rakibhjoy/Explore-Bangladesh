import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Review, SavedItinerary, TouristPlace } from '@/types';

interface AppState {
  wishlistIds: string[];
  toggleWishlist: (placeId: string) => void;
  isWishlisted: (placeId: string) => boolean;

  itineraries: SavedItinerary[];
  addItinerary: (itinerary: SavedItinerary) => void;
  deleteItinerary: (id: string) => void;
  quickAddPlaceToPlanner: string[];
  addPlaceToQuickPlanner: (placeId: string) => void;
  removePlaceFromQuickPlanner: (placeId: string) => void;
  clearQuickPlanner: () => void;

  recentSearches: string[];
  addRecentSearch: (query: string) => void;

  customPlaces: TouristPlace[];
  addCustomPlace: (place: TouristPlace) => void;
  updateCustomPlace: (place: TouristPlace) => void;
  deleteCustomPlace: (placeId: string) => void;

  reviews: Review[];
  addReview: (review: Review) => void;
  markReviewHelpful: (reviewId: string) => void;

  userProfile: {
    name: string;
    email: string;
    homeCity: string;
    visitedDistrictIds: string[];
  };
  updateUserProfile: (patch: Partial<AppState['userProfile']>) => void;
  toggleVisitedDistrict: (districtId: string) => void;
}

const INITIAL_DEMO_REVIEWS: Review[] = [
  {
    id: 'rev-1',
    placeId: 'coxs-bazar-beach',
    authorName: 'Tanvir Ahmed (Demo)',
    date: '2026-01-14',
    ratings: { overall: 5, cleanliness: 4, accessibility: 5, safety: 4, experience: 5, value: 4 },
    comment: 'Sunset near Kolatoli and Marine Drive is unforgettable. Early morning walks are much calmer and cleaner.',
    helpfulCount: 14,
    isDemoReview: true,
  },
  {
    id: 'rev-2',
    placeId: 'ratargul-swamp-forest',
    authorName: 'Nusrat Jahan (Demo)',
    date: '2026-02-02',
    ratings: { overall: 5, cleanliness: 4, accessibility: 3, safety: 4, experience: 5, value: 5 },
    comment: 'Monsoon boat ride through the submerged trees feels magical. Go early in the morning for quiet waters and birdsong.',
    helpfulCount: 19,
    isDemoReview: true,
  },
  {
    id: 'rev-3',
    placeId: 'sajek-valley',
    authorName: 'Ariful Islam (Demo)',
    date: '2026-02-18',
    ratings: { overall: 5, cleanliness: 4, accessibility: 3, safety: 4, experience: 5, value: 4 },
    comment: 'Waking up above a sea of clouds at Konglak Para is worth the winding hill road from Khagrachhari.',
    helpfulCount: 22,
    isDemoReview: true,
  },
];

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      wishlistIds: ['coxs-bazar-beach', 'ratargul-swamp-forest', 'sundarbans'],
      toggleWishlist: (placeId) =>
        set((state) => ({
          wishlistIds: state.wishlistIds.includes(placeId)
            ? state.wishlistIds.filter((id) => id !== placeId)
            : [...state.wishlistIds, placeId],
        })),
      isWishlisted: (placeId) => get().wishlistIds.includes(placeId),

      itineraries: [
        {
          id: 'itin-demo-sylhet',
          title: '3-Day Sylhet Nature & Tea Escape',
          travelType: 'Friends',
          travelers: 4,
          startDate: '2026-12-10',
          transportPreference: 'Train + Local CNG',
          accommodationPreference: 'Mid-range Resort',
          estimatedBudgetBdt: 28500,
          days: [
            { day: 1, placeIds: ['ratargul-swamp-forest', 'lalakhal'], notes: 'Arrive in Sylhet by morning train, boat ride at Ratargul and afternoon at Lalakhal.' },
            { day: 2, placeIds: ['jaflong', 'bichanakandi'], notes: 'Full day exploring stone riverbanks and foothills along the Meghalaya border.' },
            { day: 3, placeIds: ['sreemangal-tea-gardens', 'madhabkunda-waterfall'], notes: 'Tea estates, Seven Layer Tea, and evening return to Dhaka.' },
          ],
          createdAt: '2026-03-01',
        },
      ],
      addItinerary: (itinerary) =>
        set((state) => ({ itineraries: [itinerary, ...state.itineraries] })),
      deleteItinerary: (id) =>
        set((state) => ({ itineraries: state.itineraries.filter((item) => item.id !== id) })),

      quickAddPlaceToPlanner: [],
      addPlaceToQuickPlanner: (placeId) =>
        set((state) => ({
          quickAddPlaceToPlanner: state.quickAddPlaceToPlanner.includes(placeId)
            ? state.quickAddPlaceToPlanner
            : [...state.quickAddPlaceToPlanner, placeId],
        })),
      removePlaceFromQuickPlanner: (placeId) =>
        set((state) => ({
          quickAddPlaceToPlanner: state.quickAddPlaceToPlanner.filter((id) => id !== placeId),
        })),
      clearQuickPlanner: () => set({ quickAddPlaceToPlanner: [] }),

      recentSearches: ['Cox\'s Bazar', 'Sylhet', 'Sundarbans', 'Bandarban'],
      addRecentSearch: (query) => {
        const clean = query.trim();
        if (!clean) return;
        set((state) => ({
          recentSearches: [clean, ...state.recentSearches.filter((q) => q !== clean)].slice(0, 8),
        }));
      },

      customPlaces: [],
      addCustomPlace: (place) =>
        set((state) => ({ customPlaces: [place, ...state.customPlaces] })),
      updateCustomPlace: (place) =>
        set((state) => ({
          customPlaces: state.customPlaces.map((p) => (p.id === place.id ? place : p)),
        })),
      deleteCustomPlace: (placeId) =>
        set((state) => ({
          customPlaces: state.customPlaces.filter((p) => p.id !== placeId),
        })),

      reviews: INITIAL_DEMO_REVIEWS,
      addReview: (review) => set((state) => ({ reviews: [review, ...state.reviews] })),
      markReviewHelpful: (reviewId) =>
        set((state) => ({
          reviews: state.reviews.map((r) =>
            r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
          ),
        })),

      userProfile: {
        name: 'Traveler Guest',
        email: 'traveler@explorebangladesh.demo',
        homeCity: 'Dhaka',
        visitedDistrictIds: ['dhaka', 'sylhet', 'coxs-bazar'],
      },
      updateUserProfile: (patch) =>
        set((state) => ({ userProfile: { ...state.userProfile, ...patch } })),
      toggleVisitedDistrict: (districtId) =>
        set((state) => {
          const exists = state.userProfile.visitedDistrictIds.includes(districtId);
          return {
            userProfile: {
              ...state.userProfile,
              visitedDistrictIds: exists
                ? state.userProfile.visitedDistrictIds.filter((id) => id !== districtId)
                : [...state.userProfile.visitedDistrictIds, districtId],
            },
          };
        }),
    }),
    {
      name: 'explore-bangladesh-store-v1',
    }
  )
);

