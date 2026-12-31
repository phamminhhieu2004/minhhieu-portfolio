'use client';

import React, { useState } from 'react';
import {
  FileDown,
  Printer,
  Mail,
  Phone,
  MapPin,
  Globe,
  Award,
  Briefcase,
  Code2,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import type {
  Certificate,
  Lang,
  Project,
  SiteSettings,
  SkillCategory,
} from '@/types/database';

export default function CvClient({
  settings,
  skillCategories,
  projects,
  certificates,
}: {
  settings: SiteSettings | null;
  skillCategories: SkillCategory[];
  projects: Project[];
  certificates: Certificate[];
}) {
  const { lang, t } = useApp();
  const [cvLang, setCvLang] = useState<Lang>(lang);

  const activePdfUrl =
    cvLang === 'vi'
      ? settings?.cv_vi_url || settings?.cv_en_url
      : settings?.cv_en_url || settings?.cv_vi_url;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      {/* Controls Bar (hidden when printing) */}
      <div className="mb-8 flex flex-col justify-between gap-4 print:hidden sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {t.cv.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {t.cv.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* VI / EN CV Version Switcher */}
          <div className="flex rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setCvLang('vi')}
              className={`rounded-lg px-3 py-1.5 transition ${
                cvLang === 'vi'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {t.cv.viVersion}
            </button>
            <button
              type="button"
              onClick={() => setCvLang('en')}
              className={`rounded-lg px-3 py-1.5 transition ${
                cvLang === 'en'
                  ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              {t.cv.enVersion}
            </button>
          </div>

          {activePdfUrl && (
            <a
              href={activePdfUrl}
              download
              target="_blank"
              rel="noreferrer"
              id="cv-download-pdf-btn"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[var(--accent-hover)]"
            >
              <FileDown className="h-4 w-4" />
              {t.cv.downloadPdf}
            </a>
          )}

          <button
            type="button"
            id="cv-print-btn"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] px-4 py-2 text-xs font-semibold transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <Printer className="h-4 w-4" />
            {t.cv.printCv}
          </button>
        </div>
      </div>

      {/* Uploaded Supabase Storage PDF Preview (when uploaded by Admin) */}
      {activePdfUrl && (
        <div className="bento-card mb-8 overflow-hidden p-4 print:hidden">
          <iframe
            title="Uploaded CV PDF Preview"
            src={activePdfUrl}
            className="h-[680px] w-full rounded-xl border border-[var(--border-subtle)]"
          />
        </div>
      )}

      {/* Printable Live Bilingual CV Sheet synchronized with Supabase */}
      <div className="bento-card space-y-8 p-8 print:border-0 print:bg-white print:p-0 print:text-black print:shadow-none sm:p-10">
        {/* Header */}
        <header className="border-b border-[var(--border-subtle)] pb-6">
          <h2 className="text-3xl font-extrabold tracking-tight">
            {pickLang(settings, 'owner_name', cvLang) || 'Phạm Minh Hiếu'}
          </h2>
          <p className="mt-1 text-base font-semibold text-[var(--accent-primary)]">
            {pickLang(settings, 'headline', cvLang)}
          </p>

          <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[var(--text-secondary)]">
            <span className="flex items-center gap-1.5">
              <Mail className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              {settings?.email || 'phamminhhieu18022004@gmail.com'}
            </span>
            <span className="flex items-center gap-1.5">
              <Phone className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              {settings?.phone || '+84 988 180 204'}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              {pickLang(settings, 'location', cvLang) ||
                'TP. Thái Nguyên, Việt Nam'}
            </span>
            <span className="flex items-center gap-1.5">
              <Globe className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
              github.com/phamminhhieu2004
            </span>
          </div>
        </header>

        {/* Summary */}
        <section>
          <h3 className="mb-2 text-sm font-bold tracking-wider text-[var(--accent-primary)] uppercase">
            {cvLang === 'vi' ? 'Tóm tắt chuyên môn' : 'Professional Summary'}
          </h3>
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
            {pickLang(settings, 'subheadline', cvLang)}
          </p>
        </section>

        {/* Skills */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-[var(--accent-primary)] uppercase">
            <Code2 className="h-4 w-4" />
            {cvLang === 'vi' ? 'Kỹ năng kỹ thuật' : 'Technical Skills'}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {skillCategories.map((cat) => (
              <div
                key={cat.id}
                className="rounded-xl border border-[var(--border-subtle)] p-3.5"
              >
                <div className="text-xs font-bold">
                  {pickLang(cat, 'name', cvLang)}
                </div>
                <div className="mt-1.5 text-xs text-[var(--text-secondary)]">
                  {(cat.skills || []).map((s) => s.name).join(' • ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Projects */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-[var(--accent-primary)] uppercase">
            <Briefcase className="h-4 w-4" />
            {cvLang === 'vi' ? 'Dự án tiêu biểu' : 'Selected Projects'}
          </h3>
          <div className="space-y-4">
            {projects.map((p) => (
              <div
                key={p.id}
                className="border-l-2 border-[var(--accent-primary)] pl-4"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4 className="text-sm font-bold">
                    {pickLang(p, 'title', cvLang)}
                  </h4>
                  <span className="font-mono text-xs text-[var(--text-muted)]">
                    {pickLang(p, 'role', cvLang)} • {p.period}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {pickLang(p, 'summary', cvLang)}
                </p>
                <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                  {(p.tech_stack || []).join(', ')}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Certificates */}
        <section>
          <h3 className="mb-3 flex items-center gap-2 text-sm font-bold tracking-wider text-[var(--accent-primary)] uppercase">
            <Award className="h-4 w-4" />
            {cvLang === 'vi' ? 'Chứng chỉ chuyên môn' : 'Certifications'}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {certificates.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[var(--border-subtle)] p-3.5"
              >
                <div className="text-xs font-bold">
                  {pickLang(c, 'title', cvLang)}
                </div>
                <div className="mt-0.5 text-xs text-[var(--accent-primary)]">
                  {pickLang(c, 'issuer', cvLang)}
                </div>
                {c.issue_date && (
                  <div className="mt-1 font-mono text-[11px] text-[var(--text-muted)]">
                    {c.issue_date}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
