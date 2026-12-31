'use client';

import React, { useCallback, useEffect, useMemo, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  Shield,
  LayoutDashboard,
  UserCog,
  Code2,
  FolderKanban,
  Award,
  FileEdit,
  Sparkles,
  Upload,
  Trash2,
  Plus,
  Save,
  Loader2,
  CheckCircle2,
  Lock,
  MailOpen,
  Eye,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { createClient } from '@/lib/supabase/client';
import type {
  BlogComment,
  BlogPost,
  Certificate,
  ContactMessage,
  EntertainmentItem,
  HobbyItem,
  Profile,
  Project,
  SiteSettings,
  Skill,
  SkillCategory,
  UserRole,
} from '@/types/database';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'skills'
  | 'projects'
  | 'certs'
  | 'blog'
  | 'lounge';

export default function AdminDashboardClient() {
  const { user, isAdmin, authLoading, openAuthModal, lang } = useApp();
  const supabase = useMemo(() => createClient(), []);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // CMS State
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [categories, setCategories] = useState<SkillCategory[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [comments, setComments] = useState<BlogComment[]>([]);
  const [hobbies, setHobbies] = useState<HobbyItem[]>([]);
  const [entItems, setEntItems] = useState<EntertainmentItem[]>([]);
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [roles, setRoles] = useState<UserRole[]>([]);

  // Forms State
  const [newSkill, setNewSkill] = useState({
    category_id: 0,
    name: '',
    level: 85,
    years: 2,
    badge_vi: 'Thành thạo',
    badge_en: 'Advanced',
  });

  const emptyProject = {
    id: 0,
    slug: '',
    title_vi: '',
    title_en: '',
    summary_vi: '',
    summary_en: '',
    content_vi: '',
    content_en: '',
    thumbnail_url: '',
    tech_stack_csv: 'Next.js, TypeScript, Supabase',
    demo_url: '',
    github_url: '',
    role_vi: 'Full-Stack Developer',
    role_en: 'Full-Stack Developer',
    period: '2026',
    is_featured: true,
    is_published: true,
  };
  const [projForm, setProjForm] = useState(emptyProject);

  const emptyCert = {
    title_vi: '',
    title_en: '',
    issuer_vi: '',
    issuer_en: '',
    issue_date: '2026-01-01',
    credential_url: '',
    image_url: '',
    description_vi: '',
    description_en: '',
  };
  const [certForm, setCertForm] = useState(emptyCert);

  const emptyPost = {
    id: 0,
    slug: '',
    title_vi: '',
    title_en: '',
    excerpt_vi: '',
    excerpt_en: '',
    content_vi: '',
    content_en: '',
    cover_url: '',
    category_vi: 'Công nghệ',
    category_en: 'Technology',
    tags_csv: 'Next.js, Supabase',
    is_published: true,
  };
  const [postForm, setPostForm] = useState(emptyPost);
  const [previewLang, setPreviewLang] = useState<'vi' | 'en'>('vi');

  const [hobbyForm, setHobbyForm] = useState({
    category: 'movie' as 'movie' | 'book' | 'game' | 'photo',
    title_vi: '',
    title_en: '',
    creator: '',
    rating: 5,
    review_vi: '',
    review_en: '',
    image_url: '',
  });

  const [quoteForm, setQuoteForm] = useState({
    kind: 'quote' as 'quote' | 'fact',
    text_vi: '',
    text_en: '',
    author: '',
    tag_vi: 'Cảm hứng',
    tag_en: 'Inspiration',
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    const [
      sRes,
      catRes,
      skRes,
      prRes,
      ceRes,
      poRes,
      coRes,
      hoRes,
      enRes,
      meRes,
      pfRes,
      roRes,
    ] = await Promise.all([
      supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
      supabase.from('skill_categories').select('*').order('sort_order'),
      supabase.from('skills').select('*').order('sort_order'),
      supabase
        .from('projects')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('certificates')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('blog_posts')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('blog_comments')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('hobby_items')
        .select('*')
        .order('sort_order', { ascending: true }),
      supabase
        .from('entertainment_items')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('contact_messages')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false }),
      supabase.from('user_roles').select('*'),
    ]);

    if (sRes.data) setSettings(sRes.data as SiteSettings);
    const catList = (catRes.data || []) as SkillCategory[];
    setCategories(catList);
    if (catList.length > 0) {
      setNewSkill((prev) => ({
        ...prev,
        category_id: prev.category_id || catList[0].id,
      }));
    }
    setSkills((skRes.data || []) as Skill[]);
    setProjects((prRes.data || []) as Project[]);
    setCerts((ceRes.data || []) as Certificate[]);
    setPosts((poRes.data || []) as BlogPost[]);
    setComments((coRes.data || []) as BlogComment[]);
    setHobbies((hoRes.data || []) as HobbyItem[]);
    setEntItems((enRes.data || []) as EntertainmentItem[]);
    setMessages((meRes.data || []) as ContactMessage[]);
    setProfiles((pfRes.data || []) as Profile[]);
    setRoles((roRes.data || []) as UserRole[]);
    setLoadingData(false);
  }, [isAdmin, supabase]);

  useEffect(() => {
    if (!isAdmin) return;
    const id = setTimeout(() => {
      void fetchAllAdminData();
    }, 0);
    return () => clearTimeout(id);
  }, [isAdmin, fetchAllAdminData]);

  // Upload helper for Supabase Storage (`cv` or `media` buckets)
  async function uploadToBucket(
    bucket: 'cv' | 'media',
    file: File,
    customPath?: string
  ): Promise<string | null> {
    setSaving(true);
    try {
      const ext = file.name.split('.').pop() || 'bin';
      const safePath =
        customPath ||
        `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

      const { error } = await supabase.storage
        .from(bucket)
        .upload(safePath, file, { upsert: true });

      if (error) {
        notify(`Upload lỗi: ${error.message}`);
        return null;
      }

      const { data } = supabase.storage.from(bucket).getPublicUrl(safePath);
      return `${data.publicUrl}?t=${Date.now()}`;
    } finally {
      setSaving(false);
    }
  }

  // Save Site Settings
  async function handleSaveSettings(e: React.FormEvent) {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    const { error } = await supabase
      .from('site_settings')
      .update({ ...settings, updated_at: new Date().toISOString() })
      .eq('id', 1);
    setSaving(false);
    if (!error) {
      notify(
        lang === 'vi'
          ? 'Đã lưu cài đặt hồ sơ thành công!'
          : 'Profile settings saved!'
      );
    } else {
      notify(error.message);
    }
  }

  // Save or Update Project
  async function handleSaveProject(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const slug =
      projForm.slug.trim() ||
      projForm.title_vi
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const payload = {
      slug,
      title_vi: projForm.title_vi,
      title_en: projForm.title_en,
      summary_vi: projForm.summary_vi,
      summary_en: projForm.summary_en,
      content_vi: projForm.content_vi,
      content_en: projForm.content_en,
      thumbnail_url: projForm.thumbnail_url || '/images/project-nexus.jpg',
      tech_stack: projForm.tech_stack_csv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      demo_url: projForm.demo_url || null,
      github_url: projForm.github_url || null,
      role_vi: projForm.role_vi,
      role_en: projForm.role_en,
      period: projForm.period,
      is_featured: projForm.is_featured,
      is_published: projForm.is_published,
      updated_at: new Date().toISOString(),
    };

    const res = projForm.id
      ? await supabase.from('projects').update(payload).eq('id', projForm.id)
      : await supabase.from('projects').insert(payload);

    setSaving(false);
    if (!res.error) {
      setProjForm(emptyProject);
      fetchAllAdminData();
      notify(lang === 'vi' ? 'Đã lưu dự án!' : 'Project saved!');
    } else {
      notify(res.error.message);
    }
  }

  // Save or Update Blog Post
  async function handleSavePost(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const slug =
      postForm.slug.trim() ||
      postForm.title_vi
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

    const wordCount = (postForm.content_vi || postForm.content_en)
      .split(/\s+/)
      .filter(Boolean).length;
    const readingMinutes = Math.max(1, Math.round(wordCount / 180));

    const payload = {
      slug,
      title_vi: postForm.title_vi,
      title_en: postForm.title_en,
      excerpt_vi: postForm.excerpt_vi,
      excerpt_en: postForm.excerpt_en,
      content_vi: postForm.content_vi,
      content_en: postForm.content_en,
      cover_url: postForm.cover_url || '/images/project-nexus.jpg',
      category_vi: postForm.category_vi,
      category_en: postForm.category_en,
      tags: postForm.tags_csv
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      reading_minutes: readingMinutes,
      is_published: postForm.is_published,
      updated_at: new Date().toISOString(),
    };

    const res = postForm.id
      ? await supabase.from('blog_posts').update(payload).eq('id', postForm.id)
      : await supabase.from('blog_posts').insert(payload);

    setSaving(false);
    if (!res.error) {
      setPostForm(emptyPost);
      fetchAllAdminData();
      notify(lang === 'vi' ? 'Đã lưu bài viết Blog!' : 'Blog post saved!');
    } else {
      notify(res.error.message);
    }
  }

  // Gate 1: Loading session
  if (authLoading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-7 w-7 animate-spin text-[var(--accent-primary)]" />
      </div>
    );
  }

  // Gate 2: Not signed in
  if (!user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="bento-card p-8">
          <Lock className="mx-auto h-10 w-10 text-[var(--accent-primary)]" />
          <h1 className="mt-4 text-2xl font-bold">
            {lang === 'vi' ? 'Yêu cầu Đăng nhập Quản trị' : 'Admin Sign-In Required'}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {lang === 'vi'
              ? 'Hãy đăng ký hoặc đăng nhập bằng email quản trị (phamminhhieu18022004@gmail.com) để tự động nhận quyền Admin.'
              : 'Sign in with your administrator email (phamminhhieu18022004@gmail.com) to access the CMS Dashboard.'}
          </p>
          <button
            type="button"
            onClick={openAuthModal}
            className="mt-6 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            {lang === 'vi' ? 'Mở khung Đăng nhập' : 'Sign In Now'}
          </button>
        </div>
      </div>
    );
  }

  // Gate 3: Signed in, but not an Admin
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="bento-card p-8">
          <Shield className="mx-auto h-10 w-10 text-amber-500" />
          <h1 className="mt-4 text-2xl font-bold">
            {lang === 'vi' ? 'Không có quyền Quản trị (403)' : 'Admin Role Required (403)'}
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            {lang === 'vi'
              ? `Tài khoản hiện tại (${user.email}) là tài khoản Thành viên. Chỉ tài khoản có vai trò Admin trong bảng user_roles mới được chỉnh sửa dữ liệu.`
              : `Your account (${user.email}) has Member access. Only Admin accounts in user_roles can modify CMS records.`}
          </p>
        </div>
      </div>
    );
  }

  const unreadCount = messages.filter((m) => m.status === 'unread').length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold sm:text-3xl">
            <Shield className="h-7 w-7 text-[var(--accent-primary)]" />
            <span>Admin CMS Dashboard</span>
          </h1>
          <p className="mt-1 text-xs text-[var(--text-secondary)]">
            {lang === 'vi'
              ? 'Quản lý toàn bộ dữ liệu song ngữ Anh - Việt trực tiếp trên Supabase'
              : 'Manage all bilingual Vietnamese & English content directly on Supabase'}
          </p>
        </div>

        {toast && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-4 py-2 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" />
            <span>{toast}</span>
          </div>
        )}
      </div>

      {/* Navigation Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        {(
          [
            {
              id: 'overview',
              label:
                lang === 'vi'
                  ? `Hộp thư & Tổng quan (${unreadCount})`
                  : `Overview & Inbox (${unreadCount})`,
              icon: LayoutDashboard,
            },
            {
              id: 'profile',
              label: lang === 'vi' ? 'Hồ sơ, CV & Liên hệ' : 'Profile & CV',
              icon: UserCog,
            },
            {
              id: 'skills',
              label: lang === 'vi' ? 'Kỹ năng' : 'Skills',
              icon: Code2,
            },
            {
              id: 'projects',
              label: lang === 'vi' ? 'Dự án' : 'Projects',
              icon: FolderKanban,
            },
            {
              id: 'certs',
              label: lang === 'vi' ? 'Chứng chỉ' : 'Certificates',
              icon: Award,
            },
            {
              id: 'blog',
              label: lang === 'vi' ? 'Blog Markdown' : 'Blog Editor',
              icon: FileEdit,
            },
            {
              id: 'lounge',
              label: lang === 'vi' ? 'Giải trí & Người dùng' : 'Lounge & Users',
              icon: Sparkles,
            },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === item.id
                  ? 'bg-[var(--accent-primary)] text-white'
                  : 'bento-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {loadingData && (
        <div className="mb-4 flex items-center gap-2 text-xs text-[var(--text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" />
          <span>Đang đồng bộ dữ liệu Supabase...</span>
        </div>
      )}

      {/* TAB 1: OVERVIEW & CONTACT INBOX */}
      {tab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="bento-card p-5">
              <div className="text-xs text-[var(--text-secondary)]">Dự án</div>
              <div className="mt-1 font-mono text-2xl font-bold">
                {projects.length}
              </div>
            </div>
            <div className="bento-card p-5">
              <div className="text-xs text-[var(--text-secondary)]">
                Bài Blog
              </div>
              <div className="mt-1 font-mono text-2xl font-bold">
                {posts.length}
              </div>
            </div>
            <div className="bento-card p-5">
              <div className="text-xs text-[var(--text-secondary)]">
                Chứng chỉ & Kỹ năng
              </div>
              <div className="mt-1 font-mono text-2xl font-bold">
                {certs.length} / {skills.length}
              </div>
            </div>
            <div className="bento-card p-5">
              <div className="text-xs text-[var(--text-secondary)]">
                Tin nhắn chưa đọc
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-[var(--accent-primary)]">
                {unreadCount}
              </div>
            </div>
          </div>

          <div className="bento-card p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <MailOpen className="h-5 w-5 text-[var(--accent-primary)]" />
              {lang === 'vi' ? 'Hộp thư Liên hệ từ khách' : 'Contact Messages Inbox'}
            </h2>

            <div className="mt-4 space-y-3">
              {messages.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">
                  Chưa có tin nhắn liên hệ nào.
                </p>
              ) : (
                messages.map((m) => (
                  <div
                    key={m.id}
                    className={`rounded-xl border p-4 ${
                      m.status === 'unread'
                        ? 'border-[var(--accent-primary)]/40 bg-[var(--accent-soft)]/30'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-muted)]/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-xs">
                        <strong>{m.sender_name}</strong> ({m.sender_email}
                        {m.sender_phone ? ` • ${m.sender_phone}` : ''})
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        {m.status === 'unread' && (
                          <button
                            type="button"
                            onClick={async () => {
                              await supabase
                                .from('contact_messages')
                                .update({ status: 'read' })
                                .eq('id', m.id);
                              fetchAllAdminData();
                            }}
                            className="rounded-lg bg-[var(--accent-primary)] px-2.5 py-1 text-[11px] font-semibold text-white"
                          >
                            Đánh dấu đã đọc
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            await supabase
                              .from('contact_messages')
                              .delete()
                              .eq('id', m.id);
                            fetchAllAdminData();
                          }}
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-500/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                    {m.subject && (
                      <div className="mt-1 text-xs font-semibold">
                        Tiêu đề: {m.subject}
                      </div>
                    )}
                    <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                      {m.message}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PROFILE, CV PDF UPLOAD & CONTACT SETTINGS */}
      {tab === 'profile' && settings && (
        <form onSubmit={handleSaveSettings} className="bento-card space-y-5 p-6">
          <h2 className="text-lg font-bold">
            Thông tin Hồ sơ Song ngữ, Upload CV PDF & Liên hệ
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Họ tên (Tiếng Việt)
              </label>
              <input
                type="text"
                value={settings.owner_name_vi}
                onChange={(e) =>
                  setSettings({ ...settings, owner_name_vi: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Full Name (English)
              </label>
              <input
                type="text"
                value={settings.owner_name_en}
                onChange={(e) =>
                  setSettings({ ...settings, owner_name_en: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Chức danh (VI)
              </label>
              <input
                type="text"
                value={settings.headline_vi}
                onChange={(e) =>
                  setSettings({ ...settings, headline_vi: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Headline (EN)
              </label>
              <input
                type="text"
                value={settings.headline_en}
                onChange={(e) =>
                  setSettings({ ...settings, headline_en: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">
                Giới thiệu chi tiết Markdown (VI)
              </label>
              <textarea
                rows={5}
                value={settings.about_vi}
                onChange={(e) =>
                  setSettings({ ...settings, about_vi: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Detailed Bio Markdown (EN)
              </label>
              <textarea
                rows={5}
                value={settings.about_en}
                onChange={(e) =>
                  setSettings({ ...settings, about_en: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Email</label>
              <input
                type="email"
                value={settings.email}
                onChange={(e) =>
                  setSettings({ ...settings, email: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Số điện thoại
              </label>
              <input
                type="text"
                value={settings.phone}
                onChange={(e) =>
                  setSettings({ ...settings, phone: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">
                Địa điểm (VI)
              </label>
              <input
                type="text"
                value={settings.location_vi}
                onChange={(e) =>
                  setSettings({ ...settings, location_vi: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Upload CV PDF (Vietnamese & English) + Avatar to Supabase Storage */}
          <div className="grid gap-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/60 p-4 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-semibold">
                Ảnh đại diện (Upload lên bucket media)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadToBucket('media', file);
                  if (url) {
                    setSettings({ ...settings, avatar_url: url });
                    notify('Đã tải ảnh đại diện lên Supabase Storage!');
                  }
                }}
                className="text-xs"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                CV PDF Tiếng Việt (Bucket cv)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadToBucket('cv', file, 'cv-vi.pdf');
                  if (url) {
                    setSettings({ ...settings, cv_vi_url: url });
                    notify('Đã tải CV Tiếng Việt lên Supabase Storage!');
                  }
                }}
                className="text-xs"
              />
              {settings.cv_vi_url && (
                <a
                  href={settings.cv_vi_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block truncate text-[11px] text-[var(--accent-primary)] underline"
                >
                  Xem file hiện tại
                </a>
              )}
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold">
                CV PDF Tiếng Anh (Bucket cv)
              </label>
              <input
                type="file"
                accept="application/pdf"
                onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const url = await uploadToBucket('cv', file, 'cv-en.pdf');
                  if (url) {
                    setSettings({ ...settings, cv_en_url: url });
                    notify('Đã tải CV Tiếng Anh lên Supabase Storage!');
                  }
                }}
                className="text-xs"
              />
              {settings.cv_en_url && (
                <a
                  href={settings.cv_en_url}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block truncate text-[11px] text-[var(--accent-primary)] underline"
                >
                  View current PDF
                </a>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[var(--accent-hover)]"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Lưu toàn bộ cài đặt Hồ sơ
          </button>
        </form>
      )}

      {/* TAB 3: SKILLS MANAGEMENT */}
      {tab === 'skills' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!newSkill.name.trim() || !newSkill.category_id) return;
              const { error } = await supabase.from('skills').insert({
                category_id: newSkill.category_id,
                name: newSkill.name.trim(),
                level: newSkill.level,
                years: newSkill.years,
                badge_vi: newSkill.badge_vi,
                badge_en: newSkill.badge_en,
              });
              if (!error) {
                setNewSkill({ ...newSkill, name: '' });
                fetchAllAdminData();
                notify('Đã thêm kỹ năng mới!');
              }
            }}
            className="bento-card grid gap-3 p-6 sm:grid-cols-6"
          >
            <select
              value={newSkill.category_id}
              onChange={(e) =>
                setNewSkill({
                  ...newSkill,
                  category_id: Number(e.target.value),
                })
              }
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs sm:col-span-2"
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name_vi}
                </option>
              ))}
            </select>
            <input
              type="text"
              required
              placeholder="Tên kỹ năng (VD: Docker)"
              value={newSkill.name}
              onChange={(e) =>
                setNewSkill({ ...newSkill, name: e.target.value })
              }
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs sm:col-span-2"
            />
            <input
              type="number"
              min={10}
              max={100}
              value={newSkill.level}
              onChange={(e) =>
                setNewSkill({ ...newSkill, level: Number(e.target.value) })
              }
              placeholder="Mức %"
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-3.5 w-3.5" />
              Thêm
            </button>
          </form>

          <div className="grid gap-4 md:grid-cols-2">
            {categories.map((cat) => (
              <div key={cat.id} className="bento-card p-5">
                <h3 className="font-bold">
                  {cat.name_vi} / {cat.name_en}
                </h3>
                <ul className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
                  {skills
                    .filter((s) => s.category_id === cat.id)
                    .map((s) => (
                      <li
                        key={s.id}
                        className="flex items-center justify-between py-2"
                      >
                        <span>
                          <strong>{s.name}</strong> ({s.level}%)
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await supabase
                              .from('skills')
                              .delete()
                              .eq('id', s.id);
                            fetchAllAdminData();
                          }}
                          className="text-rose-500 hover:underline"
                        >
                          Xoá
                        </button>
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: PROJECTS MANAGEMENT */}
      {tab === 'projects' && (
        <div className="space-y-6">
          <form
            onSubmit={handleSaveProject}
            className="bento-card space-y-4 p-6"
          >
            <h2 className="text-base font-bold">
              {projForm.id ? 'Chỉnh sửa Dự án' : 'Thêm Dự án Mới (Song ngữ)'}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Tên dự án (Tiếng Việt) *"
                value={projForm.title_vi}
                onChange={(e) =>
                  setProjForm({ ...projForm, title_vi: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Project Title (English)"
                value={projForm.title_en}
                onChange={(e) =>
                  setProjForm({ ...projForm, title_en: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <textarea
                rows={2}
                required
                placeholder="Tóm tắt ngắn (VI) *"
                value={projForm.summary_vi}
                onChange={(e) =>
                  setProjForm({ ...projForm, summary_vi: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-sm"
              />
              <textarea
                rows={2}
                placeholder="Short Summary (EN)"
                value={projForm.summary_en}
                onChange={(e) =>
                  setProjForm({ ...projForm, summary_en: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <textarea
                rows={4}
                placeholder="Nội dung chi tiết Markdown (VI)"
                value={projForm.content_vi}
                onChange={(e) =>
                  setProjForm({ ...projForm, content_vi: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 font-mono text-xs"
              />
              <textarea
                rows={4}
                placeholder="Detailed Case Study Markdown (EN)"
                value={projForm.content_en}
                onChange={(e) =>
                  setProjForm({ ...projForm, content_en: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 font-mono text-xs"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                placeholder="Công nghệ (phân cách dấu phẩy)"
                value={projForm.tech_stack_csv}
                onChange={(e) =>
                  setProjForm({ ...projForm, tech_stack_csv: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
              <input
                type="url"
                placeholder="Link Demo"
                value={projForm.demo_url}
                onChange={(e) =>
                  setProjForm({ ...projForm, demo_url: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
              <input
                type="url"
                placeholder="Link GitHub"
                value={projForm.github_url}
                onChange={(e) =>
                  setProjForm({ ...projForm, github_url: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs font-medium">
                <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Upload ảnh Thumbnail</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadToBucket('media', file);
                    if (url) {
                      setProjForm({ ...projForm, thumbnail_url: url });
                      notify('Đã tải ảnh dự án lên!');
                    }
                  }}
                />
              </label>

              <div className="flex gap-2">
                {projForm.id > 0 && (
                  <button
                    type="button"
                    onClick={() => setProjForm(emptyProject)}
                    className="rounded-xl bg-[var(--bg-muted)] px-4 py-2 text-xs font-semibold"
                  >
                    Huỷ sửa
                  </button>
                )}
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white"
                >
                  <Save className="h-3.5 w-3.5" />
                  Lưu Dự án
                </button>
              </div>
            </div>
          </form>

          <div className="bento-card divide-y divide-[var(--border-subtle)] p-5">
            {projects.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
              >
                <div>
                  <strong className="text-sm">{p.title_vi}</strong>
                  <span className="ml-2 text-[var(--text-secondary)]">
                    ({(p.tech_stack || []).join(', ')})
                  </span>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setProjForm({
                        id: p.id,
                        slug: p.slug,
                        title_vi: p.title_vi,
                        title_en: p.title_en,
                        summary_vi: p.summary_vi,
                        summary_en: p.summary_en,
                        content_vi: p.content_vi,
                        content_en: p.content_en,
                        thumbnail_url: p.thumbnail_url || '',
                        tech_stack_csv: (p.tech_stack || []).join(', '),
                        demo_url: p.demo_url || '',
                        github_url: p.github_url || '',
                        role_vi: p.role_vi,
                        role_en: p.role_en,
                        period: p.period,
                        is_featured: p.is_featured,
                        is_published: p.is_published,
                      })
                    }
                    className="rounded-lg bg-[var(--bg-muted)] px-3 py-1 font-semibold hover:text-[var(--accent-primary)]"
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await supabase.from('projects').delete().eq('id', p.id);
                      fetchAllAdminData();
                    }}
                    className="rounded-lg bg-rose-500/10 px-3 py-1 font-semibold text-rose-500"
                  >
                    Xoá
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: CERTIFICATES MANAGEMENT */}
      {tab === 'certs' && (
        <div className="space-y-6">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const { error } = await supabase
                .from('certificates')
                .insert(certForm);
              if (!error) {
                setCertForm(emptyCert);
                fetchAllAdminData();
                notify('Đã thêm chứng chỉ mới!');
              } else {
                notify(error.message);
              }
            }}
            className="bento-card space-y-4 p-6"
          >
            <h2 className="text-base font-bold">Thêm Chứng chỉ Mới</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Tên chứng chỉ (VI) *"
                value={certForm.title_vi}
                onChange={(e) =>
                  setCertForm({ ...certForm, title_vi: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Certificate Title (EN)"
                value={certForm.title_en}
                onChange={(e) =>
                  setCertForm({ ...certForm, title_en: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <input
                type="text"
                required
                placeholder="Đơn vị cấp (VI) *"
                value={certForm.issuer_vi}
                onChange={(e) =>
                  setCertForm({ ...certForm, issuer_vi: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
              <input
                type="date"
                value={certForm.issue_date}
                onChange={(e) =>
                  setCertForm({ ...certForm, issue_date: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
              <input
                type="url"
                placeholder="Link xác thực chứng chỉ"
                value={certForm.credential_url}
                onChange={(e) =>
                  setCertForm({ ...certForm, credential_url: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs font-medium">
                <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <span>Upload ảnh minh chứng</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const url = await uploadToBucket('media', file);
                    if (url) {
                      setCertForm({ ...certForm, image_url: url });
                      notify('Đã tải ảnh minh chứng!');
                    }
                  }}
                />
              </label>
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white"
              >
                Thêm Chứng chỉ
              </button>
            </div>
          </form>

          <div className="bento-card divide-y divide-[var(--border-subtle)] p-5">
            {certs.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between py-3 text-xs"
              >
                <div>
                  <strong className="text-sm">{c.title_vi}</strong> —{' '}
                  <span className="text-[var(--text-secondary)]">
                    {c.issuer_vi} ({c.issue_date})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await supabase.from('certificates').delete().eq('id', c.id);
                    fetchAllAdminData();
                  }}
                  className="rounded-lg bg-rose-500/10 px-3 py-1 font-semibold text-rose-500"
                >
                  Xoá
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 6: SPLIT-PANE MARKDOWN BLOG EDITOR & COMMENT MODERATION */}
      {tab === 'blog' && (
        <div className="space-y-6">
          <form onSubmit={handleSavePost} className="bento-card space-y-4 p-6">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-bold">
                {postForm.id
                  ? 'Chỉnh sửa Bài viết Blog'
                  : 'Viết Bài Blog Mới (Markdown + Xem trước trực tiếp)'}
              </h2>
              <div className="flex items-center gap-2 text-xs">
                <Eye className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                <button
                  type="button"
                  onClick={() =>
                    setPreviewLang(previewLang === 'vi' ? 'en' : 'vi')
                  }
                  className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-semibold"
                >
                  Xem trước: {previewLang.toUpperCase()}
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                required
                placeholder="Tiêu đề bài viết (VI) *"
                value={postForm.title_vi}
                onChange={(e) =>
                  setPostForm({ ...postForm, title_vi: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Article Title (EN)"
                value={postForm.title_en}
                onChange={(e) =>
                  setPostForm({ ...postForm, title_en: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                placeholder="Mô tả ngắn (VI)"
                value={postForm.excerpt_vi}
                onChange={(e) =>
                  setPostForm({ ...postForm, excerpt_vi: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
              <input
                type="text"
                placeholder="Short Excerpt (EN)"
                value={postForm.excerpt_en}
                onChange={(e) =>
                  setPostForm({ ...postForm, excerpt_en: e.target.value })
                }
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
            </div>

            {/* Split-pane Markdown Editor & Live Preview */}
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="space-y-3">
                <textarea
                  rows={7}
                  required
                  placeholder="Nội dung Markdown Tiếng Việt..."
                  value={postForm.content_vi}
                  onChange={(e) =>
                    setPostForm({ ...postForm, content_vi: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 font-mono text-xs"
                />
                <textarea
                  rows={6}
                  placeholder="English Markdown Content (optional fallback)..."
                  value={postForm.content_en}
                  onChange={(e) =>
                    setPostForm({ ...postForm, content_en: e.target.value })
                  }
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 font-mono text-xs"
                />
              </div>

              <div className="markdown-body max-h-[370px] overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)]/50 p-4 text-xs">
                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                  {(previewLang === 'vi'
                    ? postForm.content_vi
                    : postForm.content_en) ||
                    '*Khung xem trước Markdown trực tiếp...*'}
                </ReactMarkdown>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs font-medium">
                  <Upload className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span>Chèn ảnh vào Markdown</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadToBucket('media', file);
                      if (url) {
                        setPostForm((prev) => ({
                          ...prev,
                          cover_url: prev.cover_url || url,
                          content_vi: `${prev.content_vi}\n\n![Image](${url})\n`,
                        }));
                        notify('Đã chèn ảnh vào bài viết!');
                      }
                    }}
                  />
                </label>

                <input
                  type="text"
                  placeholder="Tags (phân cách phẩy)"
                  value={postForm.tags_csv}
                  onChange={(e) =>
                    setPostForm({ ...postForm, tags_csv: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white"
              >
                <Save className="h-3.5 w-3.5" />
                Xuất bản / Lưu bài viết
              </button>
            </div>
          </form>

          {/* Existing Posts */}
          <div className="bento-card divide-y divide-[var(--border-subtle)] p-5">
            <h3 className="pb-2 text-sm font-bold">Danh sách Bài viết</h3>
            {posts.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-2 py-2.5 text-xs"
              >
                <strong>{p.title_vi}</strong>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setPostForm({
                        id: p.id,
                        slug: p.slug,
                        title_vi: p.title_vi,
                        title_en: p.title_en,
                        excerpt_vi: p.excerpt_vi,
                        excerpt_en: p.excerpt_en,
                        content_vi: p.content_vi,
                        content_en: p.content_en,
                        cover_url: p.cover_url || '',
                        category_vi: p.category_vi,
                        category_en: p.category_en,
                        tags_csv: (p.tags || []).join(', '),
                        is_published: p.is_published,
                      })
                    }
                    className="rounded-lg bg-[var(--bg-muted)] px-3 py-1 font-semibold"
                  >
                    Sửa
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await supabase
                        .from('blog_posts')
                        .delete()
                        .eq('id', p.id);
                      fetchAllAdminData();
                    }}
                    className="rounded-lg bg-rose-500/10 px-3 py-1 font-semibold text-rose-500"
                  >
                    Xoá
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Comments Moderation */}
          <div className="bento-card divide-y divide-[var(--border-subtle)] p-5">
            <h3 className="pb-2 text-sm font-bold">
              Kiểm duyệt Bình luận ({comments.length})
            </h3>
            {comments.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 py-2.5 text-xs"
              >
                <div>
                  <strong>{c.author_name}:</strong>{' '}
                  <span className="text-[var(--text-secondary)]">
                    {c.content}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await supabase
                      .from('blog_comments')
                      .delete()
                      .eq('id', c.id);
                    fetchAllAdminData();
                  }}
                  className="rounded-lg bg-rose-500/10 px-2.5 py-1 font-semibold text-rose-500"
                >
                  Xoá
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 7: ENTERTAINMENT ITEMS & USER ROLES */}
      {tab === 'lounge' && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-2">
            {/* Add Hobby */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const { error } = await supabase
                  .from('hobby_items')
                  .insert(hobbyForm);
                if (!error) {
                  setHobbyForm({
                    ...hobbyForm,
                    title_vi: '',
                    title_en: '',
                    review_vi: '',
                  });
                  fetchAllAdminData();
                  notify('Đã thêm mục Sở thích!');
                }
              }}
              className="bento-card space-y-3 p-5"
            >
              <h3 className="text-sm font-bold">
                Thêm Sở thích (Phim / Sách / Game / Ảnh)
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={hobbyForm.category}
                  onChange={(e) =>
                    setHobbyForm({
                      ...hobbyForm,
                      category: e.target.value as
                        | 'movie'
                        | 'book'
                        | 'game'
                        | 'photo',
                    })
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
                >
                  <option value="movie">Phim (Movie)</option>
                  <option value="book">Sách (Book)</option>
                  <option value="game">Game</option>
                  <option value="photo">Ảnh (Photo)</option>
                </select>
                <input
                  type="text"
                  placeholder="Tác giả / Đạo diễn"
                  value={hobbyForm.creator}
                  onChange={(e) =>
                    setHobbyForm({ ...hobbyForm, creator: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
                />
              </div>
              <input
                type="text"
                required
                placeholder="Tiêu đề (VI) *"
                value={hobbyForm.title_vi}
                onChange={(e) =>
                  setHobbyForm({ ...hobbyForm, title_vi: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
              />
              <textarea
                rows={2}
                placeholder="Cảm nhận ngắn (VI)"
                value={hobbyForm.review_vi}
                onChange={(e) =>
                  setHobbyForm({ ...hobbyForm, review_vi: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white"
              >
                Thêm vào Góc Sở thích ({hobbies.length})
              </button>
            </form>

            {/* Add Quote / Fun Fact */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const { error } = await supabase
                  .from('entertainment_items')
                  .insert(quoteForm);
                if (!error) {
                  setQuoteForm({
                    ...quoteForm,
                    text_vi: '',
                    text_en: '',
                    author: '',
                  });
                  fetchAllAdminData();
                  notify('Đã thêm Quote / Fun Fact!');
                }
              }}
              className="bento-card space-y-3 p-5"
            >
              <h3 className="text-sm font-bold">Thêm Quote / Fun Fact mới</h3>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={quoteForm.kind}
                  onChange={(e) =>
                    setQuoteForm({
                      ...quoteForm,
                      kind: e.target.value as 'quote' | 'fact',
                    })
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
                >
                  <option value="quote">Câu nói hay (Quote)</option>
                  <option value="fact">Fun Fact</option>
                </select>
                <input
                  type="text"
                  placeholder="Tác giả / Nguồn"
                  value={quoteForm.author}
                  onChange={(e) =>
                    setQuoteForm({ ...quoteForm, author: e.target.value })
                  }
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs"
                />
              </div>
              <textarea
                rows={2}
                required
                placeholder="Nội dung Tiếng Việt *"
                value={quoteForm.text_vi}
                onChange={(e) =>
                  setQuoteForm({ ...quoteForm, text_vi: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-xs"
              />
              <textarea
                rows={2}
                placeholder="English translation (optional)"
                value={quoteForm.text_en}
                onChange={(e) =>
                  setQuoteForm({ ...quoteForm, text_en: e.target.value })
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-3 text-xs"
              />
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white"
              >
                Lưu mục Giải trí ({entItems.length})
              </button>
            </form>
          </div>

          {/* Registered Users & Admin Role Delegation */}
          <div className="bento-card p-6">
            <h3 className="text-sm font-bold">
              Tài khoản Người dùng trên Supabase ({profiles.length})
            </h3>
            <div className="mt-3 divide-y divide-[var(--border-subtle)] text-xs">
              {profiles.map((pf) => {
                const userHasAdmin = roles.some(
                  (r) => r.user_id === pf.id && r.role === 'admin'
                );
                return (
                  <div
                    key={pf.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-2.5"
                  >
                    <div>
                      <strong>{pf.full_name || 'Member'}</strong> —{' '}
                      <span className="text-[var(--text-secondary)]">
                        {pf.email || pf.phone || pf.telegram_id || pf.id}
                      </span>
                    </div>
                    <button
                      type="button"
                      disabled={pf.id === user.id}
                      onClick={async () => {
                        if (userHasAdmin) {
                          await supabase
                            .from('user_roles')
                            .delete()
                            .eq('user_id', pf.id)
                            .eq('role', 'admin');
                        } else {
                          await supabase
                            .from('user_roles')
                            .insert({ user_id: pf.id, role: 'admin' });
                        }
                        fetchAllAdminData();
                      }}
                      className={`rounded-lg px-3 py-1 font-semibold ${
                        userHasAdmin
                          ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                          : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                      } disabled:opacity-50`}
                    >
                      {userHasAdmin ? 'Admin' : 'Cấp quyền Admin'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
