import React, { useEffect, useState } from 'react';
import { CloudSun, Thermometer, Wind, Droplets, MapPin, RefreshCw } from 'lucide-react';

interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  condition: string;
}

export const WeatherWidget: React.FC = () => {
  const [weather, setWeather] = useState<WeatherData>({
    temperature: 28,
    humidity: 78,
    windSpeed: 12,
    condition: 'Partly Cloudy'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Fetch real-time weather for SSU Bulan Campus (12.66737, 123.88159) using free Open-Meteo API
    fetch('https://api.open-meteo.com/v1/forecast?latitude=12.66737&longitude=123.88159&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m')
      .then(res => res.json())
      .then(data => {
        if (data && data.current) {
          const temp = Math.round(data.current.temperature_2m);
          const hum = data.current.relative_humidity_2m;
          const wind = Math.round(data.current.wind_speed_10m);
          const code = data.current.weather_code;

          let cond = 'Partly Cloudy';
          if (code === 0) cond = 'Clear Sky';
          else if (code >= 1 && code <= 3) cond = 'Partly Cloudy';
          else if (code >= 51 && code <= 67) cond = 'Rain Showers';
          else if (code >= 95) thunderstorm: cond = 'Thunderstorm';

          setWeather({
            temperature: temp,
            humidity: hum,
            windSpeed: wind,
            condition: cond
          });
        }
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  return (
    <div className="bg-[#330000] dark:bg-zinc-800 p-6 rounded-3xl border border-amber-400/30 text-white space-y-4 shadow-xl">
      <div className="flex items-center justify-between border-b border-[#660000] dark:border-zinc-700 pb-3">
        <div className="flex items-center gap-2">
          <CloudSun className="w-5 h-5 text-amber-400" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">Bulan, Sorsogon Realtime Weather</h4>
        </div>
        <div className="flex items-center gap-2">
          {loading && <RefreshCw className="w-3 h-3 animate-spin text-amber-400" />}
          <span className="text-[10px] bg-amber-400/20 text-amber-300 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
            <MapPin className="w-3 h-3" /> SSU Campus Area
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
        <div className="flex items-center gap-2.5 bg-[#4d0000] dark:bg-zinc-900 p-3 rounded-2xl border border-amber-400/20">
          <Thermometer className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="text-[10px] text-zinc-300 block">Temperature</span>
            <strong className="text-sm font-extrabold text-white">{weather.temperature}°C</strong>
          </div>
        </div>
        <div className="flex items-center gap-2.5 bg-[#4d0000] dark:bg-zinc-900 p-3 rounded-2xl border border-amber-400/20">
          <CloudSun className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="text-[10px] text-zinc-300 block">Condition</span>
            <strong className="text-xs font-bold text-white">{weather.condition}</strong>
          </div>
        </div>
        <div className="flex items-center gap-2.5 bg-[#4d0000] dark:bg-zinc-900 p-3 rounded-2xl border border-amber-400/20">
          <Droplets className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="text-[10px] text-zinc-300 block">Humidity</span>
            <strong className="text-xs font-bold text-white">{weather.humidity}%</strong>
          </div>
        </div>
        <div className="flex items-center gap-2.5 bg-[#4d0000] dark:bg-zinc-900 p-3 rounded-2xl border border-amber-400/20">
          <Wind className="w-5 h-5 text-amber-400 shrink-0" />
          <div>
            <span className="text-[10px] text-zinc-300 block">Wind Speed</span>
            <strong className="text-xs font-bold text-white">{weather.windSpeed} km/h</strong>
          </div>
        </div>
      </div>
      <p className="text-[11px] text-zinc-300 italic text-center pt-1">
        Live weather data from Open-Meteo for Bulan, Sorsogon. Ideal conditions for walking around SSU Bulan Campus!
      </p>
    </div>
  );
};
