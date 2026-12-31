'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Music2, ArrowUpRight } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import type { SpotifyPlaylist } from '@/types/database';

const DEFAULT_PLAYLISTS: SpotifyPlaylist[] = [
  {
    title_vi: 'Lofi Coding & Tập trung sâu',
    title_en: 'Lofi Coding & Deep Focus',
    embed_url:
      'https://open.spotify.com/embed/playlist/0vvXsWCC9xrXsKd4FyS8kM?utm_source=generator&theme=0',
  },
  {
    title_vi: 'Jazz Quán Cafe Mưa',
    title_en: 'Rainy Cafe Jazz',
    embed_url:
      'https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO?utm_source=generator&theme=0',
  },
];

export function toSpotifyEmbedUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) return DEFAULT_PLAYLISTS[0].embed_url;
  if (trimmed.includes('open.spotify.com/embed/')) return trimmed;
  const match = trimmed.match(
    /open\.spotify\.com\/(track|playlist|album|episode)\/([a-zA-Z0-9]+)/
  );
  if (match) {
    return `https://open.spotify.com/embed/${match[1]}/${match[2]}?utm_source=generator&theme=0`;
  }
  return DEFAULT_PLAYLISTS[0].embed_url;
}

export default function SpotifyMiniPlayer({
  playlists,
}: {
  playlists?: SpotifyPlaylist[];
}) {
  const { lang, t } = useApp();
  const list =
    playlists && playlists.length > 0 ? playlists : DEFAULT_PLAYLISTS;
  const [selectedIdx, setSelectedIdx] = useState(0);
  const current = list[selectedIdx] || list[0];

  return (
    <div className="bento-card flex flex-col justify-between p-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Music2 className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>{t.widgets.spotifyTitle}</span>
        </div>

        {list.length > 1 && (
          <select
            aria-label="Select Spotify playlist"
            value={selectedIdx}
            onChange={(e) => setSelectedIdx(Number(e.target.value))}
            className="max-w-44 truncate rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2 py-1 text-xs outline-none focus:border-[var(--accent-primary)]"
          >
            {list.map((pl, idx) => (
              <option key={idx} value={idx}>
                {lang === 'vi' ? pl.title_vi || pl.title_en : pl.title_en || pl.title_vi}
              </option>
            ))}
          </select>
        )}
      </div>

      <iframe
        title="Spotify Player"
        src={toSpotifyEmbedUrl(current.embed_url)}
        width="100%"
        height="152"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        className="rounded-xl border-0"
      />

      <Link
        href="/entertainment"
        className="mt-3 flex items-center justify-between rounded-xl bg-[var(--bg-muted)] px-3 py-2 text-xs font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
      >
        <span>{t.widgets.openChillRoom}</span>
        <ArrowUpRight className="h-3.5 w-3.5" />
      </Link>
    </div>
  );
}
