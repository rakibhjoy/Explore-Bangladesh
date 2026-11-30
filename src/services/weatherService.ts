export interface WeatherResult {
  configured: boolean;
  temperatureC?: number;
  condition?: string;
  humidity?: number;
  rainChance?: string;
  sourceNote: string;
}

/**
 * Weather integration layer.
 * Reads VITE_OPENWEATHER_API_KEY when configured.
 * Never fabricates live weather data when no API key is configured.
 */
export async function fetchDestinationWeather(lat: number, lng: number): Promise<WeatherResult> {
  const apiKey = import.meta.env.VITE_OPENWEATHER_API_KEY as string | undefined;
  if (!apiKey) {
    return {
      configured: false,
      sourceNote: 'Live weather API not configured (set VITE_OPENWEATHER_API_KEY in .env to enable live OpenWeatherMap forecasts).',
    };
  }

  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lng}&units=metric&appid=${apiKey}`
    );
    if (!res.ok) throw new Error('Weather fetch failed');
    const data = await res.json();
    return {
      configured: true,
      temperatureC: Math.round(data.main?.temp ?? 0),
      condition: data.weather?.[0]?.description ?? 'Clear',
      humidity: data.main?.humidity,
      rainChance: data.rain ? `${data.rain['1h'] || 0} mm/h` : 'Low',
      sourceNote: 'Live data via OpenWeatherMap',
    };
  } catch {
    return {
      configured: false,
      sourceNote: 'Unable to reach live weather service right now.',
    };
  }
}

