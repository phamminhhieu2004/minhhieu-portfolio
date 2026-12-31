import React from 'react';
import type { Metadata } from 'next';
import { createClient } from '@/lib/supabase/server';
import BlogListClient from '@/components/blog/BlogListClient';
import type { BlogPost } from '@/types/database';

export const metadata: Metadata = {
  title: 'Blog | Phạm Minh Hiếu',
  description: 'Bài viết chia sẻ kỹ thuật lập trình, kiến trúc hệ thống và góc nhìn cá nhân.',
};

export const dynamic = 'force-dynamic';

export default async function BlogPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false });

  return <BlogListClient posts={(data || []) as BlogPost[]} />;
}
