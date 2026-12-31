'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Search, ExternalLink, ArrowRight } from 'lucide-react';
import { GithubIcon as Github } from '@/components/ui/BrandIcons';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import type { Project } from '@/types/database';

export default function ProjectsClient({ projects }: { projects: Project[] }) {
  const { lang, t } = useApp();
  const [search, setSearch] = useState('');
  const [techFilter, setTechFilter] = useState('ALL');

  const allTechs = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => (p.tech_stack || []).forEach((item) => set.add(item)));
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      const matchTech =
        techFilter === 'ALL' || (p.tech_stack || []).includes(techFilter);
      if (!matchTech) return false;
      if (!q) return true;
      const title = pickLang(p, 'title', lang).toLowerCase();
      const summary = pickLang(p, 'summary', lang).toLowerCase();
      const stack = (p.tech_stack || []).join(' ').toLowerCase();
      return title.includes(q) || summary.includes(q) || stack.includes(q);
    });
  }, [projects, search, techFilter, lang]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {t.sections.projectsTitle}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {t.sections.projectsSub}
        </p>
      </div>

      {/* Search & Tech Filter */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              lang === 'vi'
                ? 'Tìm theo tên dự án, công nghệ...'
                : 'Search projects or technologies...'
            }
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2 pr-3 pl-9 text-sm outline-none focus:border-[var(--accent-primary)]"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTechFilter('ALL')}
            className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
              techFilter === 'ALL'
                ? 'bg-[var(--accent-primary)] text-white'
                : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
            }`}
          >
            {t.sections.allTech}
          </button>
          {allTechs.map((tech) => (
            <button
              key={tech}
              type="button"
              onClick={() => setTechFilter(tech)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                techFilter === tech
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
              }`}
            >
              {tech}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((proj) => (
          <article
            key={proj.id}
            className="bento-card group flex flex-col overflow-hidden"
          >
            <div className="relative aspect-video w-full overflow-hidden bg-[var(--bg-muted)]">
              <Image
                src={proj.thumbnail_url || '/images/project-nexus.jpg'}
                alt={pickLang(proj, 'title', lang)}
                fill
                sizes="(max-width: 768px) 100vw, 33vw"
                className="object-cover transition duration-500 group-hover:scale-105"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>{pickLang(proj, 'role', lang)}</span>
                  <span className="font-mono">{proj.period}</span>
                </div>
                <h2 className="mt-1.5 text-lg font-bold">
                  <Link
                    href={`/projects/${proj.slug}`}
                    className="hover:text-[var(--accent-primary)]"
                  >
                    {pickLang(proj, 'title', lang)}
                  </Link>
                </h2>
                <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {pickLang(proj, 'summary', lang)}
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(proj.tech_stack || []).map((tech) => (
                    <span
                      key={tech}
                      className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 font-mono text-[11px] text-[var(--text-secondary)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3.5 text-xs font-semibold">
                <Link
                  href={`/projects/${proj.slug}`}
                  className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
                >
                  {t.sections.readCaseStudy}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <div className="flex items-center gap-3 text-[var(--text-secondary)]">
                  {proj.github_url && (
                    <a
                      href={proj.github_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t.sections.sourceCode}
                      className="hover:text-[var(--text-primary)]"
                    >
                      <Github className="h-4 w-4" />
                    </a>
                  )}
                  {proj.demo_url && (
                    <a
                      href={proj.demo_url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={t.sections.liveDemo}
                      className="hover:text-[var(--text-primary)]"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
