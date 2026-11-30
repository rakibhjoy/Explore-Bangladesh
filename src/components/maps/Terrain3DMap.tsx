import React, { useEffect, useRef, useState } from 'react';
import maplibregl from 'maplibre-gl';
import { Box, Compass, Maximize2, RotateCw, Eye } from 'lucide-react';
import { cn } from '@/utils/cn';

interface Terrain3DMapProps {
  lat: number;
  lng: number;
  title: string;
  has3DView?: boolean;
  has360Panorama?: boolean;
  panoramaImageUrl?: string;
}

export const Terrain3DMap: React.FC<Terrain3DMapProps> = ({
  lat,
  lng,
  title,
  has3DView,
  has360Panorama,
  panoramaImageUrl,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const [mode, setMode] = useState<'3d' | '360'>(has360Panorama && !has3DView ? '360' : '3d');
  const [pitch, setPitch] = useState(55);
  const [panOffset, setPanOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const dragStartX = useRef(0);

  useEffect(() => {
    if (mode !== '3d' || !has3DView || !mapContainerRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainerRef.current,
      style: {
        version: 8,
        sources: {
          satellite: {
            type: 'raster',
            tiles: [
              'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
            ],
            tileSize: 256,
            attribution: '&copy; Esri World Imagery',
          },
        },
        layers: [
          {
            id: 'satellite-layer',
            type: 'raster',
            source: 'satellite',
          },
        ],
      },
      center: [lng, lat],
      zoom: 13.2,
      pitch,
      bearing: -20,
    });

    map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
    new maplibregl.Marker({ color: '#F49B38' })
      .setLngLat([lng, lat])
      .setPopup(new maplibregl.Popup().setHTML(`<strong>${title}</strong>`))
      .addTo(map);

    mapRef.current = map;
    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, title, mode, has3DView]);

  const handleRotate = () => {
    if (!mapRef.current) return;
    mapRef.current.easeTo({ bearing: mapRef.current.getBearing() + 45, duration: 700 });
  };

  const handleTiltToggle = () => {
    const next = pitch === 55 ? 0 : 55;
    setPitch(next);
    mapRef.current?.easeTo({ pitch: next, duration: 600 });
  };

  if (!has3DView && !has360Panorama) return null;

  return (
    <div className="rounded-3xl border border-forest-100 bg-white shadow-soft overflow-hidden">
      <div className="px-5 py-3.5 border-b border-forest-100 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Box className="h-4 w-4 text-forest-500" />
          <h3 className="font-bold text-forest-700 text-sm">
            Immersive 3D Satellite &amp; 360° Experience
          </h3>
        </div>
        <div className="flex items-center gap-1.5">
          {has3DView && (
            <button
              type="button"
              onClick={() => setMode('3d')}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-semibold transition',
                mode === '3d' ? 'bg-forest-700 text-white' : 'bg-offwhite text-charcoal/70'
              )}
            >
              3D Satellite Tilt
            </button>
          )}
          {has360Panorama && panoramaImageUrl && (
            <button
              type="button"
              onClick={() => setMode('360')}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-semibold transition inline-flex items-center gap-1',
                mode === '360' ? 'bg-forest-700 text-white' : 'bg-offwhite text-charcoal/70'
              )}
            >
              <Eye className="h-3.5 w-3.5" />
              360° Panorama
            </button>
          )}
        </div>
      </div>

      {mode === '3d' && has3DView ? (
        <div className="relative h-[360px] w-full">
          <div ref={mapContainerRef} className="h-full w-full" />
          <div className="absolute bottom-3 left-3 flex items-center gap-2 z-10">
            <button
              type="button"
              onClick={handleRotate}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-semibold text-forest-700 shadow-soft hover:bg-white"
            >
              <RotateCw className="h-3.5 w-3.5" />
              Rotate 45°
            </button>
            <button
              type="button"
              onClick={handleTiltToggle}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/95 px-3 py-1.5 text-xs font-semibold text-forest-700 shadow-soft hover:bg-white"
            >
              <Compass className="h-3.5 w-3.5" />
              {pitch > 0 ? 'Top View' : '3D Tilt'}
            </button>
          </div>
        </div>
      ) : (
        panoramaImageUrl && (
          <div
            className="relative h-[360px] w-full overflow-hidden cursor-grab active:cursor-grabbing select-none bg-forest-900"
            onMouseDown={(e) => {
              setIsDragging(true);
              dragStartX.current = e.clientX;
            }}
            onMouseMove={(e) => {
              if (!isDragging) return;
              const delta = e.clientX - dragStartX.current;
              dragStartX.current = e.clientX;
              setPanOffset((prev) => prev + delta * 0.45);
            }}
            onMouseUp={() => setIsDragging(false)}
            onMouseLeave={() => setIsDragging(false)}
          >
            <div
              className="h-full w-full bg-cover bg-repeat-x transition-[background-position] duration-75"
              style={{
                backgroundImage: `url(${panoramaImageUrl})`,
                backgroundPosition: `${panOffset}px center`,
              }}
            />
            <div className="absolute bottom-3 left-3 rounded-full bg-black/65 text-white px-3.5 py-1.5 text-xs font-medium backdrop-blur-sm">
              Drag horizontally to pan panoramic view • {title}
            </div>
            <button
              type="button"
              onClick={() => setPanOffset((p) => p - 120)}
              className="absolute bottom-3 right-3 rounded-full bg-white/90 text-forest-700 p-2 shadow-soft hover:bg-white"
              title="Pan panorama"
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        )
      )}
    </div>
  );
};

