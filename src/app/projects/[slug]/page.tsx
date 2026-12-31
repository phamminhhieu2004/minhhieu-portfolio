import React from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import ProjectDetailClient from '@/components/projects/ProjectDetailClient';
import type { Project } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!data) {
    notFound();
  }

  return <ProjectDetailClient project={data as Project} />;
}
