'use client';

import React from 'react';
import Link from 'next/link';
import { Send, MapPin, Mail } from 'lucide-react';
import {
  GithubIcon as Github,
  LinkedinIcon as Linkedin,
  FacebookIcon as Facebook,
} from '@/components/ui/BrandIcons';
import { useApp } from '@/contexts/AppContext';

export default function Footer() {
  const { lang, t } = useApp();

  return (
    <footer className="mt-20 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-4 sm:flex-row sm:px-6">
        <div className="text-center sm:text-left">
          <div className="flex items-center justify-center gap-2 font-bold sm:justify-start">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--accent-primary)] font-mono text-xs text-white">
              MH
            </span>
            <span>
              {lang === 'vi' ? 'Phạm Minh Hiếu' : 'Minh Hieu Pham'}
            </span>
          </div>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-xs text-[var(--text-secondary)] sm:justify-start">
            <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            {lang === 'vi'
              ? 'TP. Thái Nguyên, Việt Nam • Xây dựng với Next.js & Supabase'
              : 'Thai Nguyen City, Vietnam • Built with Next.js & Supabase'}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 text-xs font-medium text-[var(--text-secondary)]">
          <Link href="/projects" className="hover:text-[var(--accent-primary)]">
            {t.nav.projects}
          </Link>
          <Link href="/blog" className="hover:text-[var(--accent-primary)]">
            {t.nav.blog}
          </Link>
          <Link
            href="/entertainment"
            className="hover:text-[var(--accent-primary)]"
          >
            {t.nav.entertainment}
          </Link>
          <Link href="/cv" className="hover:text-[var(--accent-primary)]">
            {t.nav.cv}
          </Link>
        </div>

        <div className="flex items-center gap-2.5 text-[var(--text-secondary)]">
          <a
            href="https://github.com/phamminhhieu2004"
            target="_blank"
            rel="noreferrer"
            aria-label="GitHub"
            className="rounded-lg border border-[var(--border-subtle)] p-2 transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Github className="h-4 w-4" />
          </a>
          <a
            href="https://linkedin.com/in/phamminhhieu2004"
            target="_blank"
            rel="noreferrer"
            aria-label="LinkedIn"
            className="rounded-lg border border-[var(--border-subtle)] p-2 transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Linkedin className="h-4 w-4" />
          </a>
          <a
            href="https://t.me/phamminhhieu2004"
            target="_blank"
            rel="noreferrer"
            aria-label="Telegram"
            className="rounded-lg border border-[var(--border-subtle)] p-2 transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Send className="h-4 w-4" />
          </a>
          <a
            href="https://facebook.com/phamminhhieu2004"
            target="_blank"
            rel="noreferrer"
            aria-label="Facebook"
            className="rounded-lg border border-[var(--border-subtle)] p-2 transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Facebook className="h-4 w-4" />
          </a>
          <a
            href="mailto:phamminhhieu18022004@gmail.com"
            aria-label="Email"
            className="rounded-lg border border-[var(--border-subtle)] p-2 transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Mail className="h-4 w-4" />
          </a>
        </div>
      </div>
    </footer>
  );
}
