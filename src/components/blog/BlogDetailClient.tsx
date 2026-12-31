'use client';

import React, { useMemo, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import {
  ArrowLeft,
  Clock,
  Calendar,
  Heart,
  MessageSquare,
  Send,
  Trash2,
  Loader2,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';
import type { BlogComment, BlogLike, BlogPost } from '@/types/database';

export default function BlogDetailClient({
  post,
  initialLikes,
  initialComments,
}: {
  post: BlogPost;
  initialLikes: BlogLike[];
  initialComments: BlogComment[];
}) {
  const { lang, t, user, profile, isAdmin, openAuthModal } = useApp();
  const supabase = useMemo(() => createClient(), []);

  const [likes, setLikes] = useState<BlogLike[]>(initialLikes);
  const [comments, setComments] = useState<BlogComment[]>(initialComments);
  const [commentText, setCommentText] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [togglingLike, setTogglingLike] = useState(false);

  const hasLiked = useMemo(
    () => (user ? likes.some((l) => l.user_id === user.id) : false),
    [likes, user]
  );

  async function handleToggleLike() {
    if (!user) {
      openAuthModal();
      return;
    }
    if (togglingLike) return;
    setTogglingLike(true);

    try {
      if (hasLiked) {
        const { error } = await supabase
          .from('blog_likes')
          .delete()
          .eq('post_id', post.id)
          .eq('user_id', user.id);
        if (!error) {
          setLikes((prev) => prev.filter((l) => l.user_id !== user.id));
        }
      } else {
        const { data, error } = await supabase
          .from('blog_likes')
          .insert({ post_id: post.id, user_id: user.id })
          .select('*')
          .single();
        if (!error && data) {
          setLikes((prev) => [...prev, data as BlogLike]);
        }
      }
    } finally {
      setTogglingLike(false);
    }
  }

  async function handlePostComment(e: React.FormEvent) {
    e.preventDefault();
    if (!user) {
      openAuthModal();
      return;
    }
    if (!commentText.trim()) return;
    setSubmitting(true);

    try {
      const authorName =
        profile?.full_name ||
        user.user_metadata?.full_name ||
        user.email?.split('@')[0] ||
        'Member';

      const { data, error } = await supabase
        .from('blog_comments')
        .insert({
          post_id: post.id,
          user_id: user.id,
          author_name: authorName,
          author_avatar: profile?.avatar_url || null,
          content: commentText.trim(),
        })
        .select('*')
        .single();

      if (!error && data) {
        setComments((prev) => [data as BlogComment, ...prev]);
        setCommentText('');
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteComment(commentId: number) {
    const { error } = await supabase
      .from('blog_comments')
      .delete()
      .eq('id', commentId);
    if (!error) {
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    }
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <Link
        href="/blog"
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        {t.blog.backToBlog}
      </Link>

      <header className="mt-5">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
          <span className="rounded-lg bg-[var(--accent-soft)] px-2.5 py-0.5 font-semibold text-[var(--accent-primary)]">
            {pickLang(post, 'category', lang)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="h-3.5 w-3.5" />
            {post.reading_minutes} {t.sections.minRead}
          </span>
          <span className="flex items-center gap-1 font-mono">
            <Calendar className="h-3.5 w-3.5" />
            {new Date(post.published_at).toLocaleDateString(
              lang === 'vi' ? 'vi-VN' : 'en-US'
            )}
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
          {pickLang(post, 'title', lang)}
        </h1>

        <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)]">
          {pickLang(post, 'excerpt', lang)}
        </p>
      </header>

      {post.cover_url && (
        <div className="relative mt-8 aspect-[16/8] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]">
          <Image
            src={post.cover_url}
            alt={pickLang(post, 'title', lang)}
            fill
            sizes="(max-width: 896px) 100vw, 896px"
            priority
            className="object-cover"
          />
        </div>
      )}

      {/* Markdown Body */}
      <div className="bento-card markdown-body mt-8 p-6 sm:p-10">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          rehypePlugins={[rehypeHighlight]}
        >
          {pickLang(post, 'content', lang)}
        </ReactMarkdown>
      </div>

      {/* Like & Comment Engagement Bar */}
      <section className="bento-card mt-8 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
          <div className="flex items-center gap-4">
            <button
              type="button"
              id="blog-like-btn"
              onClick={handleToggleLike}
              className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                hasLiked
                  ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)] hover:border-rose-500/40'
              }`}
            >
              <Heart
                className={`h-4 w-4 ${hasLiked ? 'fill-rose-500 text-rose-500' : ''}`}
              />
              <span>
                {likes.length} {t.blog.likes}
              </span>
            </button>

            <span className="flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)]">
              <MessageSquare className="h-4 w-4" />
              {comments.length} {t.blog.comments}
            </span>
          </div>

          {!user && (
            <button
              type="button"
              onClick={openAuthModal}
              className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
            >
              {t.blog.signInToInteract}
            </button>
          )}
        </div>

        {/* Comment Form */}
        {user ? (
          <form onSubmit={handlePostComment} className="mt-5 space-y-3">
            <textarea
              rows={3}
              required
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder={t.blog.writeComment}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              id="blog-comment-submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              {t.blog.postComment}
            </button>
          </form>
        ) : null}

        {/* Comments List */}
        <div className="mt-6 space-y-4">
          {comments.length === 0 ? (
            <p className="text-center text-xs text-[var(--text-secondary)]">
              {t.blog.noComments}
            </p>
          ) : (
            comments.map((c) => (
              <div
                key={c.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent-soft)] font-mono text-xs font-bold text-[var(--accent-primary)]">
                      {(c.author_name || 'M')[0].toUpperCase()}
                    </span>
                    <div>
                      <span className="text-xs font-bold">{c.author_name}</span>
                      <span className="ml-2 font-mono text-[11px] text-[var(--text-muted)]">
                        {new Date(c.created_at).toLocaleDateString(
                          lang === 'vi' ? 'vi-VN' : 'en-US'
                        )}
                      </span>
                    </div>
                  </div>

                  {(user?.id === c.user_id || isAdmin) && (
                    <button
                      type="button"
                      onClick={() => handleDeleteComment(c.id)}
                      aria-label="Delete comment"
                      className="rounded-lg p-1 text-[var(--text-muted)] hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {c.content}
                </p>
              </div>
            ))
          )}
        </div>
      </section>
    </article>
  );
}
