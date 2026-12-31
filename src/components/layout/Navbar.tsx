'use client';

import React, { useEffect, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useTheme } from 'next-themes';
import {
  Sun,
  Moon,
  Languages,
  LogIn,
  LogOut,
  Shield,
  Menu,
  X,
  FileText,
  Sparkles,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { createClient } from '@/lib/supabase/client';

const emptySubscribe = () => () => {};

export default function Navbar() {
  const pathname = usePathname();
  const { lang, setLang, t, user, profile, isAdmin, openAuthModal, signOut } =
    useApp();
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  // Keep <meta name="color-scheme"> synchronized with resolvedTheme (Modern Web Guidance)
  useEffect(() => {
    if (!mounted || !resolvedTheme) return;
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) {
      meta.setAttribute(
        'content',
        resolvedTheme === 'dark' ? 'dark' : 'light'
      );
    }
  }, [mounted, resolvedTheme]);

  const toggleTheme = () => {
    const next = resolvedTheme === 'dark' ? 'light' : 'dark';
    setTheme(next);
    if (user) {
      const supabase = createClient();
      supabase
        .from('profiles')
        .update({
          preferred_theme: next,
          updated_at: new Date().toISOString(),
        })
        .eq('id', user.id)
        .then(() => {});
    }
  };

  const navItems = [
    { href: '/', label: t.nav.home },
    { href: '/projects', label: t.nav.projects },
    { href: '/blog', label: t.nav.blog },
    { href: '/entertainment', label: t.nav.entertainment, icon: Sparkles },
    { href: '/cv', label: t.nav.cv, icon: FileText },
    { href: '/#contact', label: t.nav.contact },
  ];

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    if (href.startsWith('/#')) return false;
    return pathname.startsWith(href);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6"
      >
        {/* Brand */}
        <Link
          href="/"
          id="nav-brand-link"
          className="flex items-center gap-2.5 font-bold tracking-tight"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--accent-primary)] font-mono text-sm font-bold text-white shadow-sm">
            MH
          </span>
          <span className="hidden text-base sm:inline">
            {lang === 'vi' ? 'Phạm Minh Hiếu' : 'Minh Hieu Pham'}
          </span>
        </Link>

        {/* Desktop Links */}
        <div className="hidden items-center gap-1 md:flex">
          {navItems.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-1.5 text-sm font-medium transition ${
                  active
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          {isAdmin && (
            <Link
              href="/admin"
              id="nav-admin-link"
              className={`ml-1 flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
                pathname.startsWith('/admin')
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'border border-[var(--accent-primary)]/40 text-[var(--accent-primary)] hover:bg-[var(--accent-soft)]'
              }`}
            >
              <Shield className="h-3.5 w-3.5" />
              {t.nav.admin}
            </Link>
          )}
        </div>

        {/* Right Controls: Language, Theme, Auth */}
        <div className="flex items-center gap-2">
          {/* Bilingual VI / EN Switch */}
          <button
            type="button"
            id="nav-lang-toggle"
            onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
            aria-label="Toggle language"
            className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-2.5 py-1.5 text-xs font-semibold transition hover:border-[var(--accent-primary)]"
          >
            <Languages className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>{lang === 'vi' ? 'VI' : 'EN'}</span>
          </button>

          {/* Light / Dark Theme Toggle */}
          <button
            type="button"
            id="nav-theme-toggle"
            onClick={toggleTheme}
            aria-label="Toggle color theme"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)] transition hover:border-[var(--accent-primary)]"
          >
            {mounted && resolvedTheme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-teal-600" />
            )}
          </button>

          {/* User Account or Sign In */}
          {user ? (
            <div className="flex items-center gap-1.5">
              <span className="hidden max-w-32 truncate rounded-xl bg-[var(--bg-muted)] px-2.5 py-1 text-xs font-medium sm:inline-block">
                {profile?.full_name ||
                  user.email?.split('@')[0] ||
                  t.nav.account}
              </span>
              <button
                type="button"
                id="nav-signout-btn"
                onClick={signOut}
                title={t.nav.signOut}
                className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-secondary)] transition hover:border-rose-500/50 hover:text-rose-500"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              id="nav-signin-btn"
              onClick={openAuthModal}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[var(--accent-hover)]"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>{t.nav.signIn}</span>
            </button>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            id="nav-mobile-menu-btn"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-8 w-8 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] md:hidden"
          >
            {mobileOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface-elevated)] px-4 py-3 md:hidden">
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`rounded-xl px-3 py-2 text-sm font-medium ${
                  isActive(item.href)
                    ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center gap-1.5 rounded-xl bg-[var(--accent-soft)] px-3 py-2 text-sm font-semibold text-[var(--accent-primary)]"
              >
                <Shield className="h-4 w-4" />
                {t.nav.admin}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
