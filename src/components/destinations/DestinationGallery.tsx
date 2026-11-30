import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Maximize2, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { PlaceImage } from '@/types';
import { SafeImage } from '@/components/ui/SafeImage';

export const DestinationGallery: React.FC<{ images: PlaceImage[]; title: string }> = ({
  images,
  title,
}) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoom, setZoom] = useState(1);

  if (!images || images.length === 0) return null;
  const active = images[activeIdx] || images[0];

  const prev = () => {
    setZoom(1);
    setActiveIdx((i) => (i - 1 + images.length) % images.length);
  };

  const next = () => {
    setZoom(1);
    setActiveIdx((i) => (i + 1) % images.length);
  };

  return (
    <div className="space-y-3">
      <div className="relative rounded-3xl overflow-hidden bg-forest-900 h-[300px] sm:h-[400px] group">
        <SafeImage
          src={active.url}
          alt={active.caption || title}
          className="h-full w-full"
        />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/25 to-transparent p-4 flex items-end justify-between gap-3 text-white">
          <div>
            <p className="text-sm font-semibold">{active.caption || title}</p>
            <p className="text-[11px] text-white/75">Credit: {active.attribution}</p>
          </div>
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/20 hover:bg-white/30 backdrop-blur-md px-3 py-1.5 text-xs font-semibold transition"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Fullscreen
          </button>
        </div>

        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label="Previous photo"
              className="absolute left-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/85 hover:bg-white text-forest-700 flex items-center justify-center shadow-soft transition"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next photo"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-white/85 hover:bg-white text-forest-700 flex items-center justify-center shadow-soft transition"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
      </div>

      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((img, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`relative h-16 w-24 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                idx === activeIdx ? 'border-forest-500 ring-2 ring-forest-500/30' : 'border-transparent opacity-75 hover:opacity-100'
              }`}
            >
              <SafeImage src={img.url} alt={img.caption} className="h-full w-full" />
            </button>
          ))}
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${title} photo gallery`}
          className="fixed inset-0 z-50 bg-black/95 flex flex-col items-center justify-center p-4"
        >
          <div className="absolute top-4 right-4 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, z + 0.35))}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(1, z - 0.35))}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setLightboxOpen(false);
              }}
              className="p-2 rounded-full bg-white/15 hover:bg-white/25 text-white"
              aria-label="Close gallery"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="max-w-5xl max-h-[80vh] overflow-auto flex items-center justify-center">
            <img
              src={active.url}
              alt={active.caption || title}
              style={{ transform: `scale(${zoom})`, transition: 'transform 0.2s ease' }}
              className="max-h-[78vh] w-auto rounded-2xl object-contain"
            />
          </div>

          <div className="mt-4 text-center text-white">
            <p className="text-sm font-semibold">{active.caption}</p>
            <p className="text-xs text-white/60 mt-0.5">
              {activeIdx + 1} / {images.length} • {active.attribution}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

