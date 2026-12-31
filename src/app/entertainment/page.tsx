import React from 'react';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import EntertainmentClient from '@/components/entertainment/EntertainmentClient';
import type {
  EntertainmentItem,
  HobbyItem,
  SiteSettings,
} from '@/types/database';

export const metadata: Metadata = {
  title: 'Giải trí & Không gian Chill | Phạm Minh Hiếu',
  description: 'Phòng Lofi Spotify, Pomodoro, bộ trộn âm thanh thiên nhiên, góc sở thích và đố vui.',
};

export const dynamic = 'force-dynamic';

export default async function EntertainmentPage() {
  const supabase = await createClient();

  const [settingsRes, hobbiesRes, itemsRes] = await Promise.all([
    supabase.from('site_settings').select('spotify_playlists').eq('id', 1).maybeSingle(),
    supabase
      .from('hobby_items')
      .select('*')
      .order('sort_order', { ascending: true }),
    supabase
      .from('entertainment_items')
      .select('*')
      .eq('is_active', true)
      .order('created_at', { ascending: false }),
  ]);

  const settings = settingsRes.data as Pick<SiteSettings, 'spotify_playlists'> | null;

  return (
    <EntertainmentClient
      playlists={settings?.spotify_playlists || []}
      hobbies={(hobbiesRes.data || []) as HobbyItem[]}
      items={(itemsRes.data || []) as EntertainmentItem[]}
    />
  );
}
