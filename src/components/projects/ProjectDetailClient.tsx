'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { GithubIcon as Github } from '@/components/ui/BrandIcons';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import type { Project } from '@/types/database';

export default function ProjectDetailClient({ project }: { project: Project }) {
  const { lang, t } = useApp();

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/projects"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        {lang === 'vi' ? 'Quay lại danh sách dự án' : 'Back to all projects'}
      </Link>

      <div className="mt-5">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-secondary)]">
          <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent-primary)]">
            {pickLang(project, 'role', lang)}
          </span>
          <span className="font-mono">{project.period}</span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {pickLang(project, 'title', lang)}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          {pickLang(project, 'summary', lang)}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          {project.demo_url && (
            <a
              href={project.demo_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              {t.sections.liveDemo}
            </a>
          )}
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] px-4 py-2 text-xs font-semibold hover:border-[var(--accent-primary)]"
            >
              <Github className="h-3.5 w-3.5" />
              {t.sections.sourceCode}
            </a>
          )}
        </div>
      </div>

      {project.thumbnail_url && (
        <div className="relative mt-8 aspect-video w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]">
          <Image
            src={project.thumbnail_url}
            alt={pickLang(project, 'title', lang)}
            fill
            sizes="(max-width: 896px) 100vw, 896px"
            priority
            className="object-cover"
          />
        </div>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {(project.tech_stack || []).map((tech) => (
          <span
            key={tech}
            className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-mono text-xs"
          >
            {tech}
          </span>
        ))}
      </div>

      <div className="bento-card markdown-body mt-8 p-6 sm:p-8">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
        >
          {pickLang(project, 'content', lang) ||
            pickLang(project, 'summary', lang)}
        </ReactMarkdown>
      </div>
    </article>
  );
}
