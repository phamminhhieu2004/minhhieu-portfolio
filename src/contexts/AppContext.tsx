'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { type User } from '@supabase/supabase-js';
import { useTheme } from 'next-themes';
import { createClient } from '@/lib/supabase/client';
import { dictionary } from '@/lib/i18n/dictionaries';
import type { Lang, Profile } from '@/types/database';

interface AppContextValue {
  lang: Lang;
  setLang: (next: Lang) => void;
  t: (typeof dictionary)[Lang];
  user: User | null;
  profile: Profile | null;
  isAdmin: boolean;
  authLoading: boolean;
  authModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  refreshAuth: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const { setTheme } = useTheme();

  const [lang, setLangState] = useState<Lang>('vi');
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => {
      try {
        const saved = localStorage.getItem('pmh_lang');
        if (saved === 'vi' || saved === 'en') {
          setLangState(saved);
          document.documentElement.lang = saved;
        }
      } catch {
        // Ignore storage restriction
      }
    }, 0);
    return () => clearTimeout(id);
  }, []);

  const loadUserDetails = useCallback(
    async (activeUser: User | null) => {
      if (!activeUser) {
        setProfile(null);
        setIsAdmin(false);
        setAuthLoading(false);
        return;
      }

      const [profileRes, roleRes] = await Promise.all([
        supabase
          .from('profiles')
          .select('*')
          .eq('id', activeUser.id)
          .maybeSingle(),
        supabase
          .from('user_roles')
          .select('role')
          .eq('user_id', activeUser.id),
      ]);

      if (profileRes.data) {
        const p = profileRes.data as Profile;
        setProfile(p);
        if (p.preferred_lang === 'vi' || p.preferred_lang === 'en') {
          setLangState(p.preferred_lang);
          document.documentElement.lang = p.preferred_lang;
          try {
            localStorage.setItem('pmh_lang', p.preferred_lang);
          } catch {
            // ignore
          }
        }
        if (
          p.preferred_theme === 'light' ||
          p.preferred_theme === 'dark' ||
          p.preferred_theme === 'system'
        ) {
          setTheme(p.preferred_theme);
        }
      }

      const roles = (roleRes.data || []).map((r) => r.role);
      setIsAdmin(roles.includes('admin'));
      setAuthLoading(false);
    },
    [supabase, setTheme]
  );

  const refreshAuth = useCallback(async () => {
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();
    setUser(currentUser);
    await loadUserDetails(currentUser);
  }, [supabase, loadUserDetails]);

  useEffect(() => {
    let active = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      const currentUser = data.user ?? null;
      setUser(currentUser);
      void loadUserDetails(currentUser);
    });
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      void loadUserDetails(nextUser);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [supabase, loadUserDetails]);

  const setLang = useCallback(
    (next: Lang) => {
      setLangState(next);
      document.documentElement.lang = next;
      try {
        localStorage.setItem('pmh_lang', next);
      } catch {
        // ignore
      }
      if (user) {
        supabase
          .from('profiles')
          .update({ preferred_lang: next, updated_at: new Date().toISOString() })
          .eq('id', user.id)
          .then(() => {});
      }
    },
    [supabase, user]
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setProfile(null);
    setIsAdmin(false);
  }, [supabase]);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      setLang,
      t: dictionary[lang],
      user,
      profile,
      isAdmin,
      authLoading,
      authModalOpen,
      openAuthModal: () => setAuthModalOpen(true),
      closeAuthModal: () => setAuthModalOpen(false),
      refreshAuth,
      signOut,
    }),
    [
      lang,
      setLang,
      user,
      profile,
      isAdmin,
      authLoading,
      authModalOpen,
      refreshAuth,
      signOut,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
