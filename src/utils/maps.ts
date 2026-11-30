export interface Coordinates {
  lat: number;
  lng: number;
}

export type TravelMode = 'driving' | 'walking' | 'transit';

export function getGoogleMapsLocationUrl(coords?: Coordinates, query?: string): string {
  if (coords && Number.isFinite(coords.lat) && Number.isFinite(coords.lng)) {
    return `https://www.google.com/maps/search/?api=1&query=${coords.lat},${coords.lng}`;
  }
  return getGoogleMapsSearchUrl(query || 'Bangladesh');
}

export function getGoogleMapsDirectionsUrl(
  destination: Coordinates | string,
  origin?: Coordinates | string,
  travelMode: TravelMode = 'driving'
): string {
  const params = new URLSearchParams({ api: '1', travelmode: travelMode });
  if (typeof destination === 'string') {
    params.set('destination', destination);
  } else {
    params.set('destination', `${destination.lat},${destination.lng}`);
  }
  if (origin) {
    if (typeof origin === 'string') {
      params.set('origin', origin);
    } else {
      params.set('origin', `${origin.lat},${origin.lng}`);
    }
  }
  return `https://www.google.com/maps/dir/?${params.toString()}`;
}

export function getGoogleMapsSearchUrl(query: string): string {
  const params = new URLSearchParams({ api: '1', query });
  return `https://www.google.com/maps/search/?${params.toString()}`;
}

export function getOpenStreetMapUrl(coords: Coordinates, zoom = 13): string {
  return `https://www.openstreetmap.org/?mlat=${coords.lat}&mlon=${coords.lng}#map=${zoom}/${coords.lat}/${coords.lng}`;
}

