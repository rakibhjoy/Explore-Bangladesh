import React from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup, Polyline } from 'react-leaflet';
import { ExternalLink, Navigation } from 'lucide-react';
import { getGoogleMapsDirectionsUrl, getGoogleMapsLocationUrl, getOpenStreetMapUrl } from '@/utils/maps';

export interface MapPinItem {
  id: string;
  label: string;
  subtitle?: string;
  lat: number;
  lng: number;
  highlight?: boolean;
}

interface TouristMapProps {
  center: { lat: number; lng: number };
  pins: MapPinItem[];
  zoom?: number;
  heightClass?: string;
  showRouteLine?: boolean;
  primaryLabel?: string;
}

export const TouristMap: React.FC<TouristMapProps> = ({
  center,
  pins,
  zoom = 12,
  heightClass = 'h-[340px]',
  showRouteLine = false,
  primaryLabel,
}) => {
  const polylinePoints = pins.map((p) => [p.lat, p.lng] as [number, number]);

  return (
    <div className="rounded-3xl border border-forest-100 bg-white shadow-soft overflow-hidden">
      <div className={heightClass}>
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={zoom}
          scrollWheelZoom={false}
          className="h-full w-full"
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          {showRouteLine && polylinePoints.length > 1 && (
            <Polyline
              positions={polylinePoints}
              pathOptions={{ color: '#16845B', weight: 3, dashArray: '6 8' }}
            />
          )}
          {pins.map((pin) => (
            <CircleMarker
              key={pin.id}
              center={[pin.lat, pin.lng]}
              radius={pin.highlight ? 9 : 6}
              pathOptions={{
                color: '#ffffff',
                weight: 2.5,
                fillColor: pin.highlight ? '#F49B38' : '#16845B',
                fillOpacity: 0.95,
              }}
            >
              <Popup>
                <div className="text-xs">
                  <p className="font-bold text-forest-700">{pin.label}</p>
                  {pin.subtitle && <p className="text-charcoal/70 mt-0.5">{pin.subtitle}</p>}
                  <p className="text-[11px] text-charcoal/50 mt-1">
                    {pin.lat.toFixed(4)}° N, {pin.lng.toFixed(4)}° E
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>
      </div>
      <div className="px-4 py-3 bg-offwhite border-t border-forest-100 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-charcoal/70 font-medium">
          Coordinates: {center.lat.toFixed(4)}° N, {center.lng.toFixed(4)}° E
        </span>
        <div className="flex items-center gap-2 flex-wrap">
          <a
            href={getGoogleMapsDirectionsUrl(center)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full bg-forest-700 text-white px-3 py-1.5 font-semibold hover:bg-forest-600 transition"
          >
            <Navigation className="h-3.5 w-3.5" />
            Directions
          </a>
          <a
            href={getGoogleMapsLocationUrl(center, primaryLabel)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-forest-200 bg-white text-forest-700 px-3 py-1.5 font-semibold hover:bg-forest-50 transition"
          >
            Google Maps
            <ExternalLink className="h-3 w-3" />
          </a>
          <a
            href={getOpenStreetMapUrl(center, zoom)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 rounded-full border border-forest-200 bg-white text-charcoal px-3 py-1.5 font-semibold hover:bg-forest-50 transition"
          >
            OpenStreetMap
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
};

