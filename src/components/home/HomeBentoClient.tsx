'use client';

import React, { useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion } from 'framer-motion';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  FileDown,
  Mail,
  ArrowRight,
  ExternalLink,
  Award,
  Calendar,
  BookOpen,
  Clock,
  Layout,
  Database,
  Cpu,
  Compass,
  Code2,
  X,
  MapPin,
} from 'lucide-react';
import { GithubIcon as Github } from '@/components/ui/BrandIcons';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import LiveClockWeather from '@/components/widgets/LiveClockWeather';
import SpotifyMiniPlayer from '@/components/widgets/SpotifyMiniPlayer';
import ContactSection from '@/components/sections/ContactSection';
import type {
  BlogPost,
  Certificate,
  Project,
  SiteSettings,
  SkillCategory,
} from '@/types/database';

function CategoryIcon({ name }: { name: string }) {
  const key = name.toLowerCase();
  if (key.includes('layout')) return <Layout className="h-5 w-5" />;
  if (key.includes('database')) return <Database className="h-5 w-5" />;
  if (key.includes('cpu')) return <Cpu className="h-5 w-5" />;
  if (key.includes('compass')) return <Compass className="h-5 w-5" />;
  return <Code2 className="h-5 w-5" />;
}

export default function HomeBentoClient({
  settings,
  skillCategories,
  projects,
  certificates,
  recentPosts,
}: {
  settings: SiteSettings | null;
  skillCategories: SkillCategory[];
  projects: Project[];
  certificates: Certificate[];
  recentPosts: BlogPost[];
}) {
  const { lang, t } = useApp();
  const [selectedTech, setSelectedTech] = useState<string>('ALL');
  const [previewCert, setPreviewCert] = useState<Certificate | null>(null);
  const certDialogRef = useRef<HTMLDialogElement>(null);

  const allTechs = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => (p.tech_stack || []).forEach((tech) => set.add(tech)));
    return Array.from(set).slice(0, 8);
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (selectedTech === 'ALL') return projects;
    return projects.filter((p) => (p.tech_stack || []).includes(selectedTech));
  }, [projects, selectedTech]);

  const openCertModal = (cert: Certificate) => {
    setPreviewCert(cert);
    requestAnimationFrame(() => {
      certDialogRef.current?.showModal();
    });
  };

  return (
    <div className="mx-auto max-w-6xl space-y-16 px-4 py-8 sm:px-6 sm:py-12">
      {/* 1. TOP BENTO GRID: HERO + ABOUT + WEATHER/CLOCK + SPOTIFY */}
      <section aria-label="Hero and Live Widgets" className="grid gap-5 lg:grid-cols-12">
        {/* Main Hero & Bio Bento Card */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bento-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-8"
        >
          <div>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-2xl border border-[var(--border-strong)] sm:h-28 sm:w-28">
                <Image
                  src={settings?.avatar_url || '/images/avatar-illustration.jpg'}
                  alt={pickLang(settings, 'owner_name', lang) || 'Phạm Minh Hiếu'}
                  fill
                  sizes="112px"
                  priority
                  className="object-cover"
                />
              </div>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>
                    {pickLang(settings, 'location', lang) ||
                      'TP. Thái Nguyên, Việt Nam'}
                  </span>
                  <span className="text-[var(--text-muted)]">•</span>
                  <span>{pickLang(settings, 'availability', lang)}</span>
                </p>
                <h1 className="mt-1.5 text-3xl font-extrabold tracking-tight sm:text-4xl">
                  {pickLang(settings, 'owner_name', lang) || 'Phạm Minh Hiếu'}
                </h1>
                <p className="mt-1 text-base font-semibold text-[var(--text-secondary)] sm:text-lg">
                  {pickLang(settings, 'headline', lang)}
                </p>
              </div>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              {pickLang(settings, 'subheadline', lang)}
            </p>

            {/* About Markdown Narrative */}
            {pickLang(settings, 'about', lang) && (
              <div className="markdown-body mt-4 rounded-xl bg-[var(--bg-muted)]/70 p-4 text-sm">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {pickLang(settings, 'about', lang)}
                </ReactMarkdown>
              </div>
            )}
          </div>

          {/* CTA Buttons & Stats */}
          <div className="mt-6 space-y-6">
            <div className="flex flex-wrap gap-3">
              <Link
                href="/cv"
                id="hero-cv-btn"
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-hover)]"
              >
                <FileDown className="h-4 w-4" />
                {t.hero.downloadCv}
              </Link>
              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-5 py-2.5 text-sm font-semibold transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
              >
                <Mail className="h-4 w-4" />
                {t.hero.contactMe}
              </a>
              <Link
                href="/projects"
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              >
                {t.hero.exploreProjects}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {settings?.stats && settings.stats.length > 0 && (
              <div className="grid grid-cols-2 gap-3 border-t border-[var(--border-subtle)] pt-5 sm:grid-cols-4">
                {settings.stats.map((st, idx) => (
                  <div key={idx}>
                    <div className="font-mono text-2xl font-bold text-[var(--accent-primary)]">
                      {st.value}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">
                      {lang === 'vi' ? st.label_vi : st.label_en}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </motion.div>

        {/* Right Bento Column: Live Clock + Open-Meteo Weather & Spotify Embed */}
        <div className="flex flex-col gap-5 lg:col-span-4">
          <LiveClockWeather defaultConfig={settings?.default_weather} />
          <SpotifyMiniPlayer playlists={settings?.spotify_playlists} />
        </div>
      </section>

      {/* 2. SKILLS SECTION */}
      <section id="skills" className="scroll-mt-24">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.sections.skillsTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t.sections.skillsSub}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {skillCategories.map((cat) => (
            <div key={cat.id} className="bento-card p-6">
              <div className="mb-4 flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <CategoryIcon name={cat.icon} />
                </span>
                <h3 className="text-base font-bold">
                  {pickLang(cat, 'name', lang)}
                </h3>
              </div>

              <div className="space-y-3.5">
                {(cat.skills || []).map((sk) => (
                  <div key={sk.id}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-[var(--text-primary)]">
                        {sk.name}
                      </span>
                      <span className="flex items-center gap-2 text-[var(--text-secondary)]">
                        {pickLang(sk, 'badge', lang) && (
                          <span className="rounded-md bg-[var(--bg-muted)] px-2 py-0.5 text-[11px] font-medium">
                            {pickLang(sk, 'badge', lang)}
                          </span>
                        )}
                        {sk.years && (
                          <span className="font-mono text-[11px]">
                            {sk.years}y
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)] transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(10, sk.level))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. FEATURED PROJECTS SECTION */}
      <section id="projects" className="scroll-mt-24">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              {t.sections.projectsTitle}
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              {t.sections.projectsSub}
            </p>
          </div>
          <Link
            href="/projects"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
          >
            {t.sections.viewAllProjects}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Tech Stack Filter Pills */}
        {allTechs.length > 0 && (
          <div className="mb-6 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedTech('ALL')}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                selectedTech === 'ALL'
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {t.sections.allTech}
            </button>
            {allTechs.map((tech) => (
              <button
                key={tech}
                type="button"
                onClick={() => setSelectedTech(tech)}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                  selectedTech === tech
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                {tech}
              </button>
            ))}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProjects.map((proj) => (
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
                  <h3 className="mt-1.5 text-lg font-bold leading-snug">
                    <Link
                      href={`/projects/${proj.slug}`}
                      className="hover:text-[var(--accent-primary)]"
                    >
                      {pickLang(proj, 'title', lang)}
                    </Link>
                  </h3>
                  <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[var(--text-secondary)]">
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
      </section>

      {/* 4. CERTIFICATES SECTION */}
      <section id="certificates" className="scroll-mt-24">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {t.sections.certsTitle}
          </h2>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t.sections.certsSub}
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bento-card flex flex-col justify-between p-5"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                    <Award className="h-5 w-5" />
                  </span>
                  {cert.issue_date && (
                    <span className="flex items-center gap-1 rounded-lg bg-[var(--bg-muted)] px-2 py-1 font-mono text-[11px] text-[var(--text-secondary)]">
                      <Calendar className="h-3 w-3" />
                      {cert.issue_date}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 text-base font-bold leading-snug">
                  {pickLang(cert, 'title', lang)}
                </h3>
                <p className="mt-1 text-xs font-medium text-[var(--accent-primary)]">
                  {t.sections.issuedBy}: {pickLang(cert, 'issuer', lang)}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {pickLang(cert, 'description', lang)}
                </p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3 text-xs font-semibold">
                {cert.image_url ? (
                  <button
                    type="button"
                    onClick={() => openCertModal(cert)}
                    className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {lang === 'vi' ? 'Xem minh chứng' : 'Preview proof'}
                  </button>
                ) : (
                  <span />
                )}
                {cert.credential_url && (
                  <a
                    href={cert.credential_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline"
                  >
                    {t.sections.verifyCert}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Native <dialog> Lightbox for Certificate Image Preview */}
        <dialog
          ref={certDialogRef}
          {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
          aria-labelledby="cert-preview-title"
          className="m-auto w-[min(94vw,680px)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-5 text-[var(--text-primary)] shadow-2xl open:block"
        >
          {previewCert && (
            <div>
              <div className="mb-3 flex items-center justify-between gap-4">
                <h1 id="cert-preview-title" className="text-base font-bold">
                  {pickLang(previewCert, 'title', lang)}
                </h1>
                <button
                  type="button"
                  onClick={() => certDialogRef.current?.close()}
                  aria-label="Close preview"
                  className="rounded-lg p-1.5 hover:bg-[var(--bg-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {previewCert.image_url && (
                <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[var(--bg-muted)]">
                  <Image
                    src={previewCert.image_url}
                    alt={pickLang(previewCert, 'title', lang)}
                    fill
                    sizes="680px"
                    className="object-cover"
                  />
                </div>
              )}
            </div>
          )}
        </dialog>
      </section>

      {/* 5. LATEST BLOG POSTS */}
      {recentPosts.length > 0 && (
        <section id="blog-preview" className="scroll-mt-24">
          <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                {t.sections.blogTitle}
              </h2>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                {t.sections.blogSub}
              </p>
            </div>
            <Link
              href="/blog"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {t.sections.viewAllBlog}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {recentPosts.map((post) => (
              <Link
                key={post.id}
                href={`/blog/${post.slug}`}
                className="bento-card group flex flex-col justify-between p-6"
              >
                <div>
                  <div className="flex items-center gap-3 text-xs text-[var(--text-secondary)]">
                    <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent-primary)]">
                      {pickLang(post, 'category', lang)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {post.reading_minutes} {t.sections.minRead}
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold transition group-hover:text-[var(--accent-primary)]">
                    {pickLang(post, 'title', lang)}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[var(--text-secondary)]">
                    {pickLang(post, 'excerpt', lang)}
                  </p>
                </div>

                <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-[var(--accent-primary)]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{lang === 'vi' ? 'Đọc bài viết' : 'Read article'}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 6. CONTACT SECTION */}
      <ContactSection settings={settings} />
    </div>
  );
}
