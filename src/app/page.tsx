import React from 'react';
import { createClient } from '@/lib/supabase/server';
import HomeBentoClient from '@/components/home/HomeBentoClient';
import type {
  BlogPost,
  Certificate,
  Project,
  SiteSettings,
  Skill,
  SkillCategory,
} from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const supabase = await createClient();

  const [settingsRes, catsRes, skillsRes, projectsRes, certsRes, postsRes] =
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
        .order('is_featured', { ascending: false })
        .order('sort_order', { ascending: true }),
      supabase
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('blog_posts')
        .select('*')
        .eq('is_published', true)
        .order('published_at', { ascending: false })
        .limit(4),
    ]);

  const allSkills = (skillsRes.data || []) as Skill[];
  const categories = ((catsRes.data || []) as SkillCategory[]).map((cat) => ({
    ...cat,
    skills: allSkills.filter((s) => s.category_id === cat.id),
  }));

  return (
    <HomeBentoClient
      settings={(settingsRes.data as SiteSettings) || null}
      skillCategories={categories}
      projects={(projectsRes.data || []) as Project[]}
      certificates={(certsRes.data || []) as Certificate[]}
      recentPosts={(postsRes.data || []) as BlogPost[]}
    />
  );
}
