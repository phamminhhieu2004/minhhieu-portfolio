'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Clock,
  CloudSun,
  CloudRain,
  Sun,
  Cloud,
  CloudLightning,
  Snowflake,
  MapPin,
  Search,
  LocateFixed,
  RotateCcw,
  Droplets,
  Wind,
  Loader2,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { createClient } from '@/lib/supabase/client';
import type { WeatherConfig } from '@/types/database';

const DEFAULT_THAI_NGUYEN: WeatherConfig = {
  city: 'Thái Nguyên',
  country: 'VN',
  lat: 21.5942,
  lon: 105.8482,
  timezone: 'Asia/Ho_Chi_Minh',
};

interface WeatherSnapshot {
  temp: number;
  feelsLike: number;
  humidity: number;
  wind: number;
  code: number;
}

interface GeoResult {
  id: number;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

function getWeatherMeta(code: number, lang: 'vi' | 'en') {
  if (code === 0)
    return {
      icon: Sun,
      label: lang === 'vi' ? 'Trời quang đãng' : 'Clear sky',
      color: 'text-amber-500',
    };
  if (code <= 3)
    return {
      icon: CloudSun,
      label: lang === 'vi' ? 'Ít mây, dịu mát' : 'Partly cloudy',
      color: 'text-teal-500',
    };
  if (code <= 48)
    return {
      icon: Cloud,
      label: lang === 'vi' ? 'Nhiều mây / Sương nhẹ' : 'Cloudy / Mist',
      color: 'text-slate-400',
    };
  if (code <= 67 || (code >= 80 && code <= 82))
    return {
      icon: CloudRain,
      label: lang === 'vi' ? 'Có mưa rào' : 'Rain showers',
      color: 'text-sky-500',
    };
  if (code <= 77)
    return {
      icon: Snowflake,
      label: lang === 'vi' ? 'Tuyết rơi' : 'Snowfall',
      color: 'text-cyan-400',
    };
  return {
    icon: CloudLightning,
    label: lang === 'vi' ? 'Mưa dông' : 'Thunderstorm',
    color: 'text-amber-400',
  };
}

export default function LiveClockWeather({
  defaultConfig,
}: {
  defaultConfig?: WeatherConfig | null;
}) {
  const { lang, t, user, profile } = useApp();
  const baseLocation = defaultConfig?.city ? defaultConfig : DEFAULT_THAI_NGUYEN;

  const [customLocation, setCustomLocation] = useState<WeatherConfig | null>(
    () => {
      if (typeof window === 'undefined') return null;
      try {
        const cached = localStorage.getItem('pmh_weather_loc');
        if (cached) {
          const parsed = JSON.parse(cached) as WeatherConfig;
          if (parsed?.city && typeof parsed.lat === 'number') {
            return parsed;
          }
        }
      } catch {
        // ignore
      }
      return null;
    }
  );
  const [now, setNow] = useState<Date | null>(null);
  const [weather, setWeather] = useState<WeatherSnapshot | null>(null);
  const [loadingWeather, setLoadingWeather] = useState(true);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<GeoResult[]>([]);
  const [searching, setSearching] = useState(false);

  const location: WeatherConfig = useMemo(
    () =>
      customLocation ??
      (profile?.weather_city && profile.weather_lat && profile.weather_lon
        ? {
            city: profile.weather_city,
            lat: profile.weather_lat,
            lon: profile.weather_lon,
            timezone: profile.weather_timezone || 'Asia/Ho_Chi_Minh',
          }
        : baseLocation),
    [customLocation, profile, baseLocation]
  );

  // Live 1-second clock tick
  useEffect(() => {
    const immediate = setTimeout(() => setNow(new Date()), 0);
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => {
      clearTimeout(immediate);
      clearInterval(timer);
    };
  }, []);

  // Fetch Open-Meteo current weather
  const fetchWeather = useCallback(async (loc: WeatherConfig) => {
    try {
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`;
      const res = await fetch(url);
      if (!res.ok) throw new Error('Weather fetch failed');
      const data = await res.json();
      if (data?.current) {
        setWeather({
          temp: Math.round(data.current.temperature_2m),
          feelsLike: Math.round(data.current.apparent_temperature),
          humidity: Math.round(data.current.relative_humidity_2m),
          wind: Math.round(data.current.wind_speed_10m),
          code: Number(data.current.weather_code ?? 1),
        });
      }
    } catch {
      // Fallback mild reading if offline
    } finally {
      setLoadingWeather(false);
    }
  }, []);

  useEffect(() => {
    const initial = setTimeout(() => {
      void fetchWeather(location);
    }, 0);
    const interval = setInterval(() => {
      void fetchWeather(location);
    }, 10 * 60 * 1000);
    return () => {
      clearTimeout(initial);
      clearInterval(interval);
    };
  }, [location, fetchWeather]);

  const applyLocation = (next: WeatherConfig) => {
    setCustomLocation(next);
    setPickerOpen(false);
    setQuery('');
    setResults([]);
    try {
      localStorage.setItem('pmh_weather_loc', JSON.stringify(next));
    } catch {
      // ignore
    }
    if (user) {
      const supabase = createClient();
      supabase
        .from('profiles')
        .update({
          weather_city: next.city,
          weather_lat: next.lat,
          weather_lon: next.lon,
          weather_timezone: next.timezone,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .then(() => {});
    }
  };

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          query.trim()
        )}&count=5&language=${lang}&format=json`
      );
      const data = await res.json();
      setResults(data?.results || []);
    } catch {
      setResults([]);
    } finally {
      setSearching(false);
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) return;
    setSearching(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setSearching(false);
        applyLocation({
          city: lang === 'vi' ? 'Vị trí hiện tại' : 'Current Location',
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        });
      },
      () => {
        setSearching(false);
      }
    );
  }

  const tz = location.timezone || 'Asia/Ho_Chi_Minh';
  let timeStr = '--:--:--';
  let dateStr = '';
  if (now) {
    try {
      timeStr = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
        timeZone: tz,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(now);
      dateStr = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
        timeZone: tz,
        weekday: 'long',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(now);
    } catch {
      timeStr = now.toLocaleTimeString();
    }
  }

  const meta = getWeatherMeta(weather?.code ?? 1, lang);
  const WeatherIcon = meta.icon;

  return (
    <div className="bento-card flex flex-col justify-between p-5">
      {/* Live Clock Header */}
      <div>
        <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            {t.widgets.liveTime}
          </span>
          <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-mono text-[11px]">
            {tz}
          </span>
        </div>

        <div
          id="live-clock-display"
          className="mt-2 font-mono text-3xl font-bold tracking-tight text-[var(--text-primary)]"
        >
          {timeStr}
        </div>
        <p className="mt-0.5 text-xs capitalize text-[var(--text-secondary)]">
          {dateStr}
        </p>
      </div>

      {/* Divider */}
      <div className="my-4 border-t border-[var(--border-subtle)]" />

      {/* Open-Meteo Live Weather */}
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-sm font-semibold">
            <MapPin className="h-4 w-4 text-[var(--accent-primary)]" />
            <span>{location.city}</span>
          </div>
          <button
            type="button"
            id="weather-change-city-btn"
            onClick={() => setPickerOpen((v) => !v)}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
          >
            {t.widgets.changeCity}
          </button>
        </div>

        {pickerOpen && (
          <div className="mt-3 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3">
            <form onSubmit={handleSearch} className="flex gap-1.5">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t.widgets.searchCityPlaceholder}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-2.5 py-1.5 text-xs outline-none focus:border-[var(--accent-primary)]"
              />
              <button
                type="submit"
                aria-label="Search city"
                className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1.5 text-white"
              >
                {searching ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={handleUseMyLocation}
                className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[11px] font-medium hover:text-[var(--accent-primary)]"
              >
                <LocateFixed className="h-3 w-3" />
                {t.widgets.myLocation}
              </button>
              <button
                type="button"
                onClick={() => applyLocation(baseLocation)}
                className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface-elevated)] px-2 py-1 text-[11px] font-medium hover:text-[var(--accent-primary)]"
              >
                <RotateCcw className="h-3 w-3" />
                {t.widgets.resetDefault}
              </button>
            </div>

            {results.length > 0 && (
              <ul className="max-h-36 divide-y divide-[var(--border-subtle)] overflow-y-auto rounded-lg bg-[var(--bg-surface-elevated)] text-xs">
                {results.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() =>
                        applyLocation({
                          city: r.name,
                          country: r.country,
                          lat: r.latitude,
                          lon: r.longitude,
                          timezone: r.timezone || 'Asia/Ho_Chi_Minh',
                        })
                      }
                      className="flex w-full items-center justify-between px-2.5 py-1.5 text-left hover:bg-[var(--accent-soft)]"
                    >
                      <span className="font-medium">
                        {r.name}
                        {r.admin1 ? `, ${r.admin1}` : ''}
                      </span>
                      <span className="text-[11px] text-[var(--text-muted)]">
                        {r.country}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div className="mt-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--bg-muted)]">
              {loadingWeather && !weather ? (
                <Loader2 className="h-5 w-5 animate-spin text-[var(--accent-primary)]" />
              ) : (
                <WeatherIcon className={`h-6 w-6 ${meta.color}`} />
              )}
            </div>
            <div>
              <div className="text-2xl font-bold">
                {weather ? `${weather.temp}°C` : '--°C'}
              </div>
              <div className="text-xs text-[var(--text-secondary)]">
                {meta.label}
              </div>
            </div>
          </div>

          {weather && (
            <div className="space-y-1 text-right text-xs text-[var(--text-secondary)]">
              <div className="flex items-center justify-end gap-1">
                <Droplets className="h-3.5 w-3.5 text-sky-500" />
                <span>
                  {t.widgets.humidity}: {weather.humidity}%
                </span>
              </div>
              <div className="flex items-center justify-end gap-1">
                <Wind className="h-3.5 w-3.5 text-teal-500" />
                <span>
                  {t.widgets.wind}: {weather.wind} km/h
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
