import React, { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, CircleMarker, Popup, useMap } from 'react-leaflet';
import type { LatLngBoundsExpression, Layer, PathOptions } from 'leaflet';
import type { Feature, FeatureCollection, MultiPolygon, Polygon, Position } from 'geojson';
import { useNavigate } from 'react-router-dom';
import {
  Crosshair,
  Layers,
  Maximize2,
  Minimize2,
  RotateCcw,
  Search,
  MapPin,
  Navigation,
} from 'lucide-react';
import {
  categories,
  districts,
  divisions,
  getAllPlaces,
  getDivisionById,
  matchDistrictFromGeoName,
} from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';
import { useLanguage } from '@/hooks/useLanguage';
import { calculateDistanceKm } from '@/utils/distance';
import type { District } from '@/types';
import { cn } from '@/utils/cn';

export type MapTileStyle = 'clean' | 'standard' | 'satellite' | 'terrain' | 'dark';

const TILE_LAYERS: Record<MapTileStyle, { label: string; url?: string; attribution: string }> = {
  clean: {
    label: 'Bangladesh Only',
    attribution: '&copy; geoBoundaries ADM0/ADM2',
  },
  standard: {
    label: 'Standard',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
  },
  satellite: {
    label: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri World Imagery',
  },
  terrain: {
    label: 'Terrain',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap (CC-BY-SA)',
  },
  dark: {
    label: 'Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; CartoDB &copy; OpenStreetMap',
  },
};

const BD_CENTER: [number, number] = [23.685, 90.3563];
const BD_BOUNDS: LatLngBoundsExpression = [
  [20.52, 87.92],
  [26.7, 92.75],
];

const WORLD_OUTER_RING: Position[] = [
  [-180, -90],
  [180, -90],
  [180, 90],
  [-180, 90],
  [-180, -90],
];

function buildBangladeshMask(boundary: FeatureCollection): Feature<Polygon> | null {
  const holes: Position[][] = [];
  for (const feature of boundary.features) {
    const geom = feature.geometry;
    if (geom.type === 'Polygon') {
      if (geom.coordinates[0]) holes.push(geom.coordinates[0]);
    } else if (geom.type === 'MultiPolygon') {
      const mp = geom as MultiPolygon;
      for (const poly of mp.coordinates) {
        if (poly[0]) holes.push(poly[0]);
      }
    }
  }
  if (holes.length === 0) return null;
  return {
    type: 'Feature',
    properties: { role: 'outside-bangladesh-mask' },
    geometry: {
      type: 'Polygon',
      coordinates: [WORLD_OUTER_RING, ...holes],
    },
  };
}

const MapViewController: React.FC<{
  center: [number, number];
  zoom: number;
  resetSignal: number;
}> = ({ center, zoom, resetSignal }) => {
  const map = useMap();
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.7 });
  }, [center, zoom, resetSignal, map]);
  return null;
};

interface BangladeshMapProps {
  initialDivisionId?: string;
  initialDistrictId?: string;
  heightClass?: string;
  compact?: boolean;
  onSelectDistrict?: (district: District) => void;
}

export const BangladeshMap: React.FC<BangladeshMapProps> = ({
  initialDivisionId = 'all',
  initialDistrictId,
  heightClass = 'h-[560px]',
  compact = false,
  onSelectDistrict,
}) => {
  const navigate = useNavigate();
  const { localize } = useLanguage();
  const customPlaces = useAppStore((s) => s.customPlaces);
  const allPlaces = useMemo(() => getAllPlaces(customPlaces), [customPlaces]);

  const [geoData, setGeoData] = useState<FeatureCollection | null>(null);
  const [boundaryData, setBoundaryData] = useState<FeatureCollection | null>(null);
  const [geoError, setGeoError] = useState<string | null>(null);
  const [tileStyle, setTileStyle] = useState<MapTileStyle>('clean');
  const [selectedDivision, setSelectedDivision] = useState<string>(initialDivisionId);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showPlaces, setShowPlaces] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoveredDistrict, setHoveredDistrict] = useState<District | null>(null);
  const [activeDistrict, setActiveDistrict] = useState<District | null>(() =>
    initialDistrictId ? districts.find((d) => d.id === initialDistrictId) || null : null
  );
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [locationMsg, setLocationMsg] = useState<string | null>(null);
  const [mapView, setMapView] = useState<{ center: [number, number]; zoom: number; signal: number }>({
    center: initialDistrictId
      ? (() => {
          const d = districts.find((x) => x.id === initialDistrictId);
          return d ? [d.coordinates.lat, d.coordinates.lng] : BD_CENTER;
        })()
      : initialDivisionId !== 'all'
      ? (() => {
          const div = getDivisionById(initialDivisionId);
          return div ? [div.coordinates.lat, div.coordinates.lng] : BD_CENTER;
        })()
      : BD_CENTER,
    zoom: initialDistrictId ? 10 : initialDivisionId !== 'all' ? 8 : 7,
    signal: 0,
  });

  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let active = true;
    const baseUrl = import.meta.env.BASE_URL || '/';
    fetch(`${baseUrl}data/bangladesh-districts.geojson`)
      .then((res) => {
        if (!res.ok) throw new Error('GeoJSON boundary file not found');
        return res.json();
      })
      .then((data: FeatureCollection) => {
        if (active) setGeoData(data);
      })
      .catch(() => {
        if (active) {
          setGeoError(
            'Official district polygon GeoJSON is unavailable; showing verified district markers instead.'
          );
        }
      });

    fetch(`${baseUrl}data/bangladesh-boundary.geojson`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: FeatureCollection | null) => {
        if (active && data) setBoundaryData(data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const outsideMaskGeoJson = useMemo(
    () => (boundaryData ? buildBangladeshMask(boundaryData) : null),
    [boundaryData]
  );

  const filteredDistricts = useMemo(() => {
    return districts.filter((d) => {
      const matchDiv = selectedDivision === 'all' || d.divisionId === selectedDivision;
      const q = searchTerm.trim().toLowerCase();
      const matchSearch =
        !q ||
        d.name.en.toLowerCase().includes(q) ||
        d.name.bn.includes(q) ||
        (d.name.hi && d.name.hi.includes(q));
      return matchDiv && matchSearch;
    });
  }, [selectedDivision, searchTerm]);

  const filteredPlaces = useMemo(() => {
    return allPlaces.filter((p) => {
      const matchDiv = selectedDivision === 'all' || p.divisionId === selectedDivision;
      const matchCat = selectedCategory === 'all' || p.categoryId === selectedCategory;
      return matchDiv && matchCat;
    });
  }, [allPlaces, selectedDivision, selectedCategory]);

  const nearbyPlaces = useMemo(() => {
    if (!userLocation) return [];
    return allPlaces
      .map((p) => ({
        place: p,
        distanceKm: calculateDistanceKm(
          userLocation.lat,
          userLocation.lng,
          p.coordinates.lat,
          p.coordinates.lng
        ),
      }))
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 4);
  }, [userLocation, allPlaces]);

  const filteredGeoJson = useMemo<FeatureCollection | null>(() => {
    if (!geoData) return null;
    if (selectedDivision === 'all' && !searchTerm.trim()) return geoData;
    const allowedIds = new Set(filteredDistricts.map((d) => d.id));
    return {
      ...geoData,
      features: geoData.features.filter((f) => {
        const shapeName = String(f.properties?.shapeName || f.properties?.NAME_2 || '');
        const matched = matchDistrictFromGeoName(shapeName);
        return matched ? allowedIds.has(matched.id) : false;
      }),
    };
  }, [geoData, selectedDivision, searchTerm, filteredDistricts]);

  const handleDivisionSelect = (divId: string) => {
    setSelectedDivision(divId);
    if (divId === 'all') {
      setMapView((v) => ({ center: BD_CENTER, zoom: 7, signal: v.signal + 1 }));
    } else {
      const div = getDivisionById(divId);
      if (div) {
        setMapView((v) => ({
          center: [div.coordinates.lat, div.coordinates.lng],
          zoom: 8,
          signal: v.signal + 1,
        }));
      }
    }
  };

  const handleResetView = () => {
    setSelectedDivision(initialDivisionId);
    setSelectedCategory('all');
    setSearchTerm('');
    setActiveDistrict(null);
    setMapView((v) => ({ center: BD_CENTER, zoom: 7, signal: v.signal + 1 }));
  };

  const handleLocateUser = () => {
    if (!navigator.geolocation) {
      setLocationMsg('Geolocation is not supported by your browser.');
      return;
    }
    setLocating(true);
    setLocationMsg(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserLocation(coords);
        setMapView((v) => ({ center: [coords.lat, coords.lng], zoom: 10, signal: v.signal + 1 }));
        setLocating(false);
      },
      () => {
        setLocationMsg('Location permission denied or unavailable.');
        setLocating(false);
      },
      { timeout: 8000 }
    );
  };

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen?.().catch(() => {});
      setIsFullscreen(true);
    } else {
      document.exitFullscreen?.().catch(() => {});
      setIsFullscreen(false);
    }
  };

  const styleFeature = (feature?: Feature): PathOptions => {
    const shapeName = String(feature?.properties?.shapeName || '');
    const matched = matchDistrictFromGeoName(shapeName);
    const div = matched ? getDivisionById(matched.divisionId) : undefined;
    const isActive = matched && activeDistrict?.id === matched.id;
    const isClean = tileStyle === 'clean';
    return {
      fillColor: div?.color || '#16845B',
      fillOpacity: isActive ? (isClean ? 0.92 : 0.68) : isClean ? 0.72 : 0.36,
      color: isActive ? '#F49B38' : isClean ? '#ffffff' : '#123B2A',
      weight: isActive ? 2.5 : isClean ? 1.2 : 1.1,
    };
  };

  const onEachDistrict = (feature: Feature, layer: Layer) => {
    const shapeName = String(feature.properties?.shapeName || '');
    const matched = matchDistrictFromGeoName(shapeName);
    const label = matched
      ? `${localize(matched.name)} (${matched.name.bn})`
      : shapeName;

    layer.bindTooltip(label, {
      sticky: true,
      direction: 'top',
      className: 'bd-district-tooltip',
    });

    layer.on({
      mouseover: (e) => {
        const target = e.target;
        target.setStyle({ fillOpacity: 0.62, weight: 2.2, color: '#F49B38' });
        if (matched) setHoveredDistrict(matched);
      },
      mouseout: (e) => {
        const target = e.target;
        target.setStyle(styleFeature(feature));
        setHoveredDistrict(null);
      },
      click: () => {
        if (matched) {
          setActiveDistrict(matched);
          setMapView((v) => ({
            center: [matched.coordinates.lat, matched.coordinates.lng],
            zoom: 9,
            signal: v.signal + 1,
          }));
          if (onSelectDistrict) {
            onSelectDistrict(matched);
          } else {
            navigate(`/district/${matched.slug}`);
          }
        }
      },
    });
  };

  const tile = TILE_LAYERS[tileStyle];

  return (
    <div
      ref={containerRef}
      className={cn(
        'rounded-3xl border border-forest-100 bg-white shadow-card overflow-hidden flex flex-col',
        isFullscreen && 'rounded-none h-screen'
      )}
    >
      {/* Map Controls Toolbar */}
      <div className="p-3 sm:p-4 bg-white border-b border-forest-100 flex flex-wrap items-center gap-2.5 justify-between">
        {/* Search District */}
        <div className="relative w-full sm:flex-1 sm:min-w-[180px] sm:max-w-xs">
          <Search className="h-4 w-4 text-charcoal/45 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search any of 64 districts..."
            aria-label="Search districts on map"
            className="w-full pl-9 pr-3 py-2 text-sm rounded-xl border border-forest-200 bg-offwhite focus:bg-white focus:border-forest-500 outline-none transition"
          />
        </div>

        {/* Division Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-0.5">
          <button
            type="button"
            onClick={() => handleDivisionSelect('all')}
            className={cn(
              'px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition',
              selectedDivision === 'all'
                ? 'bg-forest-700 text-white'
                : 'bg-offwhite text-charcoal/80 hover:bg-forest-50'
            )}
          >
            All (64)
          </button>
          {divisions.map((div) => (
            <button
              key={div.id}
              type="button"
              onClick={() => handleDivisionSelect(div.id)}
              className={cn(
                'px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5',
                selectedDivision === div.id
                  ? 'bg-forest-700 text-white'
                  : 'bg-offwhite text-charcoal/80 hover:bg-forest-50'
              )}
            >
              <span
                className="h-2 w-2 rounded-full shrink-0"
                style={{ backgroundColor: div.color }}
              />
              {localize(div.name)}
            </button>
          ))}
        </div>

        {/* Category + Style + Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          {!compact && (
            <select
              aria-label="Filter tourist attractions by category"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="text-xs font-medium rounded-xl border border-forest-200 bg-offwhite px-2.5 py-2 outline-none"
            >
              <option value="all">All Attractions</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {localize(cat.name)}
                </option>
              ))}
            </select>
          )}

          <div className="inline-flex items-center rounded-xl border border-forest-200 bg-offwhite p-0.5 overflow-x-auto max-w-full">
            {(Object.keys(TILE_LAYERS) as MapTileStyle[]).map((styleKey) => (
              <button
                key={styleKey}
                type="button"
                onClick={() => setTileStyle(styleKey)}
                className={cn(
                  'px-2 sm:px-2.5 py-1 rounded-lg text-[11px] sm:text-xs font-medium whitespace-nowrap transition',
                  tileStyle === styleKey
                    ? 'bg-forest-700 text-white shadow-sm'
                    : 'text-charcoal/70 hover:text-forest-700'
                )}
              >
                {TILE_LAYERS[styleKey].label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowPlaces((v) => !v)}
            title="Toggle attraction markers"
            className={cn(
              'inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border text-xs font-medium transition',
              showPlaces
                ? 'border-forest-500 bg-forest-50 text-forest-700'
                : 'border-forest-200 bg-white text-charcoal/70'
            )}
          >
            <Layers className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Places</span>
          </button>

          <button
            type="button"
            onClick={handleLocateUser}
            disabled={locating}
            title="Find my location"
            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl border border-forest-200 bg-white hover:bg-forest-50 text-xs font-medium text-charcoal transition"
          >
            <Crosshair className={cn('h-3.5 w-3.5', locating && 'animate-spin')} />
            <span className="hidden md:inline">Near Me</span>
          </button>

          <button
            type="button"
            onClick={handleResetView}
            title="Reset map view"
            className="p-2 rounded-xl border border-forest-200 bg-white hover:bg-forest-50 text-charcoal transition"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={toggleFullscreen}
            title="Toggle fullscreen"
            className="p-2 rounded-xl border border-forest-200 bg-white hover:bg-forest-50 text-charcoal transition"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {geoError && (
        <div className="px-4 py-2 bg-amber-50 border-b border-amber-200 text-xs text-amber-800">
          {geoError}
        </div>
      )}
      {locationMsg && (
        <div className="px-4 py-2 bg-sky-50 border-b border-sky-200 text-xs text-sky-800">
          {locationMsg}
        </div>
      )}

      {/* Map Canvas */}
      <div className={cn('relative w-full', isFullscreen ? 'flex-1' : heightClass)}>
        <MapContainer
          center={mapView.center}
          zoom={mapView.zoom}
          minZoom={7}
          maxZoom={17}
          maxBounds={BD_BOUNDS}
          maxBoundsViscosity={1.0}
          className={cn(
            'h-full w-full',
            tileStyle === 'dark' ? '!bg-[#0B1712]' : '!bg-[#EEF3EF]'
          )}
          scrollWheelZoom={true}
        >
          {tile.url && <TileLayer url={tile.url} attribution={tile.attribution} />}
          <MapViewController center={mapView.center} zoom={mapView.zoom} resetSignal={mapView.signal} />

          {/* Inverse Mask: hides all areas outside Bangladesh's national boundary */}
          {tile.url && outsideMaskGeoJson && (
            <GeoJSON
              key={`bd-mask-${tileStyle}`}
              data={outsideMaskGeoJson}
              interactive={false}
              style={{
                fillColor: tileStyle === 'dark' ? '#0B1712' : '#EEF3EF',
                fillOpacity: 1,
                stroke: false,
              }}
            />
          )}

          {/* Crisp Bangladesh National Outline */}
          {boundaryData && (
            <GeoJSON
              key={`bd-outline-${tileStyle}`}
              data={boundaryData}
              interactive={false}
              style={{
                fillOpacity: 0,
                color: tileStyle === 'dark' ? '#429B7B' : '#123B2A',
                weight: 2,
              }}
            />
          )}

          {filteredGeoJson && (
            <GeoJSON
              key={`${selectedDivision}-${searchTerm}-${activeDistrict?.id || 'none'}-${tileStyle}`}
              data={filteredGeoJson}
              style={styleFeature}
              onEachFeature={onEachDistrict}
            />
          )}

          {/* Tourist Attraction Markers */}
          {showPlaces &&
            filteredPlaces.map((place) => (
              <CircleMarker
                key={place.id}
                center={[place.coordinates.lat, place.coordinates.lng]}
                radius={6}
                pathOptions={{
                  color: '#ffffff',
                  weight: 2,
                  fillColor: '#F49B38',
                  fillOpacity: 0.95,
                }}
              >
                <Popup>
                  <div className="min-w-[190px] p-0.5">
                    <p className="text-xs font-semibold uppercase tracking-wide text-forest-500 mb-0.5">
                      {place.categoryId}
                    </p>
                    <h4 className="font-bold text-sm text-forest-700 leading-snug">
                      {localize(place.name)}
                    </h4>
                    <p className="text-xs text-charcoal/70 mt-1 line-clamp-2">
                      {localize(place.shortDescription)}
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate(`/places/${place.slug}`)}
                      className="mt-2 w-full rounded-lg bg-forest-700 text-white text-xs font-semibold py-1.5 px-3 hover:bg-forest-600 transition"
                    >
                      Explore Place →
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            ))}

          {/* User Geolocation Marker */}
          {userLocation && (
            <CircleMarker
              center={[userLocation.lat, userLocation.lng]}
              radius={8}
              pathOptions={{
                color: '#ffffff',
                weight: 3,
                fillColor: '#0284C7',
                fillOpacity: 1,
              }}
            >
              <Popup>
                <span className="text-xs font-semibold">Your Current Location</span>
              </Popup>
            </CircleMarker>
          )}
        </MapContainer>

        {/* Live Hover Info Chip */}
        {hoveredDistrict && (
          <div className="pointer-events-none absolute top-3 left-14 z-[400] rounded-2xl bg-forest-800/95 text-white px-4 py-2.5 shadow-float backdrop-blur-md max-w-xs">
            <p className="text-[11px] uppercase tracking-wider text-warmOrange-300 font-semibold">
              {localize(getDivisionById(hoveredDistrict.divisionId)?.name)} Division
            </p>
            <p className="font-bold text-sm">{localize(hoveredDistrict.name)}</p>
            <p className="text-xs text-white/80 mt-0.5 line-clamp-1">
              {hoveredDistrict.famousAttractions.slice(0, 2).join(' • ')}
            </p>
            <p className="text-[11px] text-emerald-300 mt-1">Click to open district page →</p>
          </div>
        )}

        {/* Map Legend */}
        <div className="hidden sm:block absolute bottom-3 left-3 z-[400] rounded-2xl bg-white/95 backdrop-blur-md border border-forest-100 px-3.5 py-2.5 shadow-soft max-w-xs">
          <p className="text-[11px] font-bold uppercase tracking-wider text-forest-700 mb-1.5">
            Divisions Legend ({filteredDistricts.length} Districts)
          </p>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1">
            {divisions.map((div) => (
              <div key={div.id} className="flex items-center gap-1.5 text-[11px] text-charcoal/80">
                <span className="h-2.5 w-2.5 rounded-sm shrink-0" style={{ backgroundColor: div.color }} />
                <span>{localize(div.name)}</span>
              </div>
            ))}
          </div>
          <div className="mt-2 pt-1.5 border-t border-forest-100 flex items-center gap-2 text-[11px] text-charcoal/70">
            <span className="h-2.5 w-2.5 rounded-full bg-warmOrange border border-white shadow-sm" />
            <span>Tourist Attractions ({filteredPlaces.length})</span>
          </div>
        </div>

        {/* Nearby Places Drawer when user shares location */}
        {nearbyPlaces.length > 0 && (
          <div className="absolute bottom-3 right-3 z-[400] rounded-2xl bg-white/95 backdrop-blur-md border border-forest-100 p-3 shadow-float w-64">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-forest-700 inline-flex items-center gap-1">
                <Navigation className="h-3.5 w-3.5 text-warmOrange" />
                Nearest Attractions
              </span>
              <button
                type="button"
                onClick={() => setUserLocation(null)}
                className="text-[11px] text-charcoal/50 hover:text-charcoal"
              >
                Close
              </button>
            </div>
            <div className="space-y-1.5">
              {nearbyPlaces.map(({ place, distanceKm }) => (
                <button
                  key={place.id}
                  type="button"
                  onClick={() => navigate(`/places/${place.slug}`)}
                  className="w-full text-left flex items-center justify-between gap-2 text-xs p-1.5 rounded-lg hover:bg-forest-50 transition"
                >
                  <span className="font-medium text-charcoal truncate flex items-center gap-1">
                    <MapPin className="h-3 w-3 text-forest-500 shrink-0" />
                    {localize(place.name)}
                  </span>
                  <span className="text-[11px] font-semibold text-forest-600 shrink-0">
                    {distanceKm} km
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

