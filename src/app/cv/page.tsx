import React from 'react';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import CvClient from '@/components/cv/CvClient';
import type {
  Certificate,
  Project,
  SiteSettings,
  Skill,
  SkillCategory,
} from '@/types/database';

export const metadata: Metadata = {
  title: 'CV / Hồ sơ Năng lực | Phạm Minh Hiếu',
  description: 'Xem trước và tải xuống CV song ngữ Anh - Việt của Phạm Minh Hiếu.',
};

export const dynamic = 'force-dynamic';

export default async function CvPage() {
  const supabase = await createClient();

  const [settingsRes, catsRes, skillsRes, projectsRes, certsRes] =
    await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase
        .from('skill_categories')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('skills')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('projects')
        .select('*')
        .eq('is_published', true)
        .order('sort_order', { ascending: true }),
      supabase
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true }),
    ]);

  const allSkills = (skillsRes.data || []) as Skill[];
  const categories = ((catsRes.data || []) as SkillCategory[]).map((cat) => ({
    ...cat,
    skills: allSkills.filter((s) => s.category_id === cat.id),
  }));

  return (
    <CvClient
      settings={(settingsRes.data as SiteSettings) || null}
      skillCategories={categories}
      projects={(projectsRes.data || []) as Project[]}
      certificates={(certsRes.data || []) as Certificate[]}
    />
  );
}
