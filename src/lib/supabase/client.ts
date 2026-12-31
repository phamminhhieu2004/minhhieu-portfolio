import { createBrowserClient } from '@supabase/ssr';

const FALLBACK_URL = 'https://fgamukzntzwrmxnfqjhh.supabase.co';
const FALLBACK_KEY = 'sb_publishable_-ag1E0GvBjqDSqMXsJmPUQ_QXChVYPm';

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || FALLBACK_URL,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || FALLBACK_KEY
  );
}
