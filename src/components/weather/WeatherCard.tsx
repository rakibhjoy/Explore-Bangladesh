import React, { useEffect, useState } from 'react';
import { CloudSun, Droplets, Thermometer, Calendar, Info } from 'lucide-react';
import { fetchDestinationWeather, type WeatherResult } from '@/services/weatherService';

interface WeatherCardProps {
  lat: number;
  lng: number;
  bestSeason: string;
  locationName: string;
}

export const WeatherCard: React.FC<WeatherCardProps> = ({
  lat,
  lng,
  bestSeason,
  locationName,
}) => {
  const [weather, setWeather] = useState<WeatherResult | null>(null);

  useEffect(() => {
    let mounted = true;
    fetchDestinationWeather(lat, lng).then((res) => {
      if (mounted) setWeather(res);
    });
    return () => {
      mounted = false;
    };
  }, [lat, lng]);

  return (
    <div className="rounded-3xl bg-white border border-forest-100 p-5 shadow-soft space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="font-display font-bold text-base text-forest-700 inline-flex items-center gap-2">
          <CloudSun className="h-5 w-5 text-warmOrange" />
          Weather &amp; Season
        </h3>
        <span className="text-[11px] font-medium text-charcoal/55">{locationName}</span>
      </div>

      {weather?.configured ? (
        <div className="grid grid-cols-3 gap-2 text-center bg-forest-50 rounded-2xl p-3">
          <div>
            <Thermometer className="h-4 w-4 mx-auto text-warmOrange mb-1" />
            <p className="text-lg font-bold text-forest-700">{weather.temperatureC}°C</p>
            <p className="text-[11px] text-charcoal/60 capitalize">{weather.condition}</p>
          </div>
          <div>
            <Droplets className="h-4 w-4 mx-auto text-sky-600 mb-1" />
            <p className="text-lg font-bold text-forest-700">{weather.humidity}%</p>
            <p className="text-[11px] text-charcoal/60">Humidity</p>
          </div>
          <div>
            <CloudSun className="h-4 w-4 mx-auto text-forest-500 mb-1" />
            <p className="text-sm font-bold text-forest-700 mt-1">{weather.rainChance}</p>
            <p className="text-[11px] text-charcoal/60">Rain</p>
          </div>
        </div>
      ) : (
        <div className="rounded-2xl bg-offwhite border border-forest-100 p-3.5 text-xs text-charcoal/75 flex items-start gap-2.5">
          <Info className="h-4 w-4 text-forest-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-forest-700">Live Weather Unavailable</p>
            <p className="mt-0.5 leading-relaxed">
              {weather?.sourceNote || 'Configure VITE_OPENWEATHER_API_KEY to enable live forecasts. We never fabricate live weather.'}
            </p>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-charcoal/80 pt-1">
        <Calendar className="h-4 w-4 text-forest-500 shrink-0" />
        <span>
          <strong>Recommended Season:</strong> {bestSeason}
        </span>
      </div>
    </div>
  );
};

