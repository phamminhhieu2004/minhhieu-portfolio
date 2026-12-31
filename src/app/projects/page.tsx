import React from 'react';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import ProjectsClient from '@/components/projects/ProjectsClient';
import type { Project } from '@/types/database';

export const metadata: Metadata = {
  title: 'Dự án | Phạm Minh Hiếu',
  description: 'Danh sách các dự án phần mềm và ứng dụng web của Phạm Minh Hiếu.',
};

export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('is_published', true)
    .order('is_featured', { ascending: false })
    .order('sort_order', { ascending: true });

  return <ProjectsClient projects={(data || []) as Project[]} />;
}
