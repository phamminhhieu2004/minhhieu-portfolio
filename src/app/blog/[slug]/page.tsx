import React from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import BlogDetailClient from '@/components/blog/BlogDetailClient';
import type { BlogComment, BlogLike, BlogPost } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();

  const { data: postData } = await supabase
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .maybeSingle();

  if (!postData) {
    notFound();
  }

  const post = postData as BlogPost;
  const [likesRes, commentsRes] = await Promise.all([
    supabase.from('blog_likes').select('*').eq('post_id', post.id),
    supabase
      .from('blog_comments')
      .select('*')
      .eq('post_id', post.id)
      .eq('is_approved', true)
      .order('created_at', { ascending: false }),
  ]);

  return (
    <BlogDetailClient
      post={post}
      initialLikes={(likesRes.data || []) as BlogLike[]}
      initialComments={(commentsRes.data || []) as BlogComment[]}
    />
  );
}
