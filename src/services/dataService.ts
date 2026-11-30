import divisionsData from '@/data/divisions.json';
import districtsData from '@/data/districts.json';
import upazilasData from '@/data/upazilas.json';
import categoriesData from '@/data/categories.json';
import placesData from '@/data/places.json';
import hotelsData from '@/data/hotels.json';
import foodsData from '@/data/foods.json';
import transportData from '@/data/transport.json';
import guidesData from '@/data/guides.json';
import type {
  Category,
  District,
  Division,
  FoodItem,
  Hotel,
  TouristPlace,
  TransportRoute,
  TravelGuide,
  Upazila,
} from '@/types';

export const divisions = divisionsData as Division[];
export const districts = districtsData as District[];
export const upazilas = upazilasData as Upazila[];
export const categories = categoriesData as Category[];
export const basePlaces = placesData as TouristPlace[];
export const hotels = hotelsData as Hotel[];
export const foods = foodsData as FoodItem[];
export const transportRoutes = transportData as TransportRoute[];
export const travelGuides = guidesData as TravelGuide[];

export function getDivisionById(id: string): Division | undefined {
  return divisions.find((d) => d.id === id || d.slug === id);
}

export function getDistrictById(id: string): District | undefined {
  return districts.find((d) => d.id === id || d.slug === id);
}

export function getDistrictsByDivision(divisionId: string): District[] {
  return districts.filter((d) => d.divisionId === divisionId);
}

export function getUpazilaById(id: string): Upazila | undefined {
  return upazilas.find((u) => u.id === id || u.slug === id);
}

export function getUpazilasByDistrict(districtId: string): Upazila[] {
  return upazilas.filter((u) => u.districtId === districtId);
}

export function getCategoryById(id: string): Category | undefined {
  return categories.find((c) => c.id === id || c.slug === id);
}

export function getAllPlaces(customPlaces: TouristPlace[] = []): TouristPlace[] {
  return [...customPlaces, ...basePlaces];
}

export function getPlaceBySlug(slug: string, customPlaces: TouristPlace[] = []): TouristPlace | undefined {
  return getAllPlaces(customPlaces).find((p) => p.slug === slug || p.id === slug);
}

export function matchDistrictFromGeoName(geoName: string): District | undefined {
  const norm = (s: string) =>
    s
      .toLowerCase()
      .replace(/['’.\-\s]+/g, '')
      .replace(/zila|district/g, '');
  const target = norm(geoName);

  const aliases: Record<string, string> = {
    chittagong: 'chattogram',
    comilla: 'cumilla',
    bogra: 'bogura',
    barisal: 'barishal',
    jessore: 'jashore',
    nawabganj: 'chapainawabganj',
    chapainawabganj: 'chapainawabganj',
    maulvibazar: 'moulvibazar',
    netrakona: 'netrokona',
    brahmanbaria: 'brahmanbaria',
    brahamanbaria: 'brahmanbaria',
    coxsbazar: 'coxs-bazar',
    jhalakati: 'jhalokati',
    khagrachari: 'khagrachhari',
    narayanganj: 'narayanganj',
    munshiganj: 'munshiganj',
    kishoreganj: 'kishoreganj',
    lakshmipur: 'lakshmipur',
    manikganj: 'manikganj',
    shariatpur: 'shariatpur',
    sunamganj: 'sunamganj',
    sirajganj: 'sirajganj',
    nilphamari: 'nilphamari',
    gaibandha: 'gaibandha',
    panchagarh: 'panchagarh',
    thakurgaon: 'thakurgaon',
    lalmonirhat: 'lalmonirhat',
  };

  const mappedSlug = aliases[target] || target;
  return districts.find(
    (d) =>
      norm(d.name.en) === target ||
      norm(d.geoJsonRef) === target ||
      d.id === mappedSlug ||
      norm(d.id) === mappedSlug
  );
}
