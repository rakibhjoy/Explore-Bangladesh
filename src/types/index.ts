export type Language = 'bn' | 'en' | 'hi';

export interface LocalizedText {
  bn: string;
  en: string;
  hi?: string;
}

export type VerificationStatus =
  | 'verified'
  | 'needs_verification'
  | 'community_submitted'
  | 'official_source'
  | 'updated_recently';

export interface Division {
  id: string;
  slug: string;
  name: LocalizedText;
  color: string;
  districtCount: number;
  coordinates: { lat: number; lng: number };
  coverImage: string;
  imageAttribution: string;
  shortDescription: LocalizedText;
  longDescription: LocalizedText;
  highlights: string[];
  famousFoods: string[];
  bestSeason: string;
}

export interface DistrictAttraction {
  name: string;
  description: string;
  image: string;
  imageAttribution: string;
  wikiUrl?: string;
}

export interface District {
  id: string;
  slug: string;
  divisionId: string;
  name: LocalizedText;
  coordinates: { lat: number; lng: number };
  geoJsonRef: string;
  coverImage: string;
  imageAttribution: string;
  shortDescription: LocalizedText;
  longDescription: LocalizedText;
  famousAttractions: string[];
  attractionDetails?: DistrictAttraction[];
  popularFood: string[];
  transportFromDhaka: string;
  estimatedDailyBudgetBdt?: string;
  bestTimeToVisit: string;
  localCulture?: string;
  history?: string;
  safetyNote?: string;
  verificationStatus: VerificationStatus;
}

export interface Upazila {
  id: string;
  slug: string;
  districtId: string;
  divisionId: string;
  name: LocalizedText;
  coordinates: { lat: number; lng: number };
  coverImage: string;
  imageAttribution: string;
  introduction: LocalizedText;
  natureAndScenery: string;
  localMarkets: string[];
  famousFood: string[];
  transportInfo: string;
  accommodationSummary: string;
  travelTips: string[];
  verificationStatus: VerificationStatus;
}

export interface Category {
  id: string;
  slug: string;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
  coverImage: string;
  recommendedSeason: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
}

export interface PlaceImage {
  url: string;
  caption: string;
  attribution: string;
}

export interface TouristPlace {
  id: string;
  slug: string;
  name: LocalizedText;
  categoryId: string;
  divisionId: string;
  districtId: string;
  upazilaId?: string;
  coordinates: { lat: number; lng: number };
  shortDescription: LocalizedText;
  description: LocalizedText;
  history?: string;
  natureInfo?: string;
  cultureInfo?: string;
  openingHours?: string;
  entranceFee?: string;
  bestTimeToVisit: string;
  duration: string;
  difficulty: 'Easy' | 'Moderate' | 'Challenging';
  accessibility: string;
  safetyInfo: string;
  photographyInfo: string;
  facilities: string[];
  transportation: string;
  accommodationTips: string;
  foodTips: string;
  images: PlaceImage[];
  has3DView?: boolean;
  has360Panorama?: boolean;
  panoramaImageUrl?: string;
  isFeatured?: boolean;
  isTrending?: boolean;
  verificationStatus: VerificationStatus;
  source: string;
  lastUpdated: string;
  isMockDemo?: boolean;
}

export interface Hotel {
  id: string;
  name: string;
  type: 'Hotel' | 'Resort' | 'Guest House' | 'Eco Resort' | 'Homestay' | 'Cottage' | 'Camping';
  districtId: string;
  divisionId: string;
  priceRangeBdt?: string;
  facilities: string[];
  description: string;
  coverImage: string;
  imageAttribution: string;
  externalBookingUrl?: string;
  verificationStatus: VerificationStatus;
  isMockDemo: boolean;
}

export interface FoodItem {
  id: string;
  name: LocalizedText;
  districtId: string;
  divisionId: string;
  origin: string;
  description: string;
  whereToTry: string;
  priceRangeBdt?: string;
  type: 'Traditional' | 'Street Food' | 'Sweet' | 'Seafood' | 'Beverage';
  image: string;
  imageAttribution: string;
  verificationStatus: VerificationStatus;
}

export interface TransportRoute {
  id: string;
  from: string;
  toDistrictId: string;
  modes: Array<'Bus' | 'Train' | 'Air' | 'Launch' | 'Ferry' | 'Private Car' | 'CNG' | 'Boat'>;
  routeSummary: string;
  estimatedDuration: string;
  estimatedCostBdt?: string;
  tips: string;
}

export interface TravelGuide {
  id: string;
  slug: string;
  title: LocalizedText;
  excerpt: LocalizedText;
  content: string[];
  category: string;
  readTime: string;
  author: string;
  publishedDate: string;
  coverImage: string;
  imageAttribution: string;
  relatedDistrictIds: string[];
}

export interface Review {
  id: string;
  placeId: string;
  authorName: string;
  date: string;
  ratings: {
    overall: number;
    cleanliness: number;
    accessibility: number;
    safety: number;
    experience: number;
    value: number;
  };
  comment: string;
  helpfulCount: number;
  isDemoReview: boolean;
}

export interface ItineraryDay {
  day: number;
  placeIds: string[];
  notes: string;
}

export interface SavedItinerary {
  id: string;
  title: string;
  travelType: 'Solo' | 'Couple' | 'Family' | 'Friends' | 'Group' | 'Adventure' | 'Luxury' | 'Budget';
  travelers: number;
  startDate: string;
  transportPreference: string;
  accommodationPreference: string;
  estimatedBudgetBdt: number;
  days: ItineraryDay[];
  createdAt: string;
}

