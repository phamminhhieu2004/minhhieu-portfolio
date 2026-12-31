'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, Clock, Calendar, Tag } from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import type { BlogPost } from '@/types/database';

export default function BlogListClient({ posts }: { posts: BlogPost[] }) {
  const { lang, t } = useApp();
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('ALL');

  const categories = useMemo(() => {
    const set = new Set<string>();
    posts.forEach((p) => {
      const cat = pickLang(p, 'category', lang);
      if (cat) set.add(cat);
    });
    return Array.from(set);
  }, [posts, lang]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return posts.filter((p) => {
      const cat = pickLang(p, 'category', lang);
      if (selectedCat !== 'ALL' && cat !== selectedCat) return false;
      if (!q) return true;
      const title = pickLang(p, 'title', lang).toLowerCase();
      const excerpt = pickLang(p, 'excerpt', lang).toLowerCase();
      const tags = (p.tags || []).join(' ').toLowerCase();
      return title.includes(q) || excerpt.includes(q) || tags.includes(q);
    });
  }, [posts, search, selectedCat, lang]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {t.sections.blogTitle}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {t.sections.blogSub}
        </p>
      </div>

      {/* Search & Category Filter */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.blog.searchPlaceholder}
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-sm outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedCat('ALL')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              selectedCat === 'ALL'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
            }`}
          >
            {t.blog.allCategories}
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                selectedCat === cat
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {filtered.map((post) => (
          <Link
            key={post.id}
            href={`/blog/${post.slug}`}
            className="bento-card group flex flex-col overflow-hidden"
          >
            {post.cover_url && (
              <div className="relative aspect-[16/8] w-full overflow-hidden bg-[var(--bg-muted)]">
                <Image
                  src={post.cover_url}
                  alt={pickLang(post, 'title', lang)}
                  fill
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="object-cover transition duration-500 group-hover:scale-105"
                />
              </div>
            )}

            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                  <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent-primary)]">
                    {pickLang(post, 'category', lang)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {post.reading_minutes} {t.sections.minRead}
                  </span>
                  <span className="flex items-center gap-1 font-mono">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(post.published_at).toLocaleDateString(
                      lang === 'vi' ? 'vi-VN' : 'en-US'
                    )}
                  </span>
                </div>

                <h2 className="mt-3 text-xl font-bold transition group-hover:text-[var(--accent-primary)]">
                  {pickLang(post, 'title', lang)}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {pickLang(post, 'excerpt', lang)}
                </p>
              </div>

              {(post.tags || []).length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--border-subtle)] pt-3.5">
                  {post.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                    >
                      <Tag className="h-2.5 w-2.5" />
                      {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
