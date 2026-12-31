-- ============================================================
-- Minh Hieu Portfolio — Supabase Schema, RLS & Storage Policies
-- ============================================================

create schema if not exists private;

-- 1. Profiles & Roles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  username text unique,
  avatar_url text,
  bio text,
  telegram_id text unique,
  phone text,
  preferred_lang text not null default 'vi' check (preferred_lang in ('vi', 'en')),
  preferred_theme text not null default 'system' check (preferred_theme in ('light', 'dark', 'system')),
  weather_city text,
  weather_lat double precision,
  weather_lon double precision,
  weather_timezone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.user_roles (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('admin', 'user')),
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create index if not exists user_roles_user_id_idx on public.user_roles (user_id);

-- Private helper for non-recursive Admin checks in RLS
create or replace function private.is_admin()
returns boolean
language sql
security definer
stable
set search_path = ''
as $$
  select exists (
    select 1
    from public.user_roles
    where user_id = (select auth.uid())
      and role = 'admin'
  );
$$;

revoke all on schema private from public;
grant usage on schema private to anon, authenticated, service_role;
revoke all on function private.is_admin() from public;
grant execute on function private.is_admin() to anon, authenticated, service_role;

-- Trigger to auto-create profile and assign roles on signup
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url, phone, telegram_id)
  values (
    new.id,
    new.email,
    coalesce(
      new.raw_user_meta_data->>'full_name',
      new.raw_user_meta_data->>'name',
      split_part(coalesce(new.email, 'Member'), '@', 1)
    ),
    coalesce(new.raw_user_meta_data->>'avatar_url', new.raw_user_meta_data->>'picture'),
    new.phone,
    new.raw_user_meta_data->>'telegram_id'
  )
  on conflict (id) do update
    set email = coalesce(excluded.email, public.profiles.email),
        full_name = coalesce(public.profiles.full_name, excluded.full_name),
        avatar_url = coalesce(public.profiles.avatar_url, excluded.avatar_url),
        updated_at = now();

  insert into public.user_roles (user_id, role)
  values (new.id, 'user')
  on conflict (user_id, role) do nothing;

  if lower(coalesce(new.email, '')) = 'phamminhhieu18022004@gmail.com' then
    insert into public.user_roles (user_id, role)
    values (new.id, 'admin')
    on conflict (user_id, role) do nothing;
  end if;

  return new;
end;
$$;

revoke all on function private.handle_new_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- 2. Site Settings (Singleton row id = 1)
create table if not exists public.site_settings (
  id int primary key default 1 check (id = 1),
  owner_name_vi text not null default 'Phạm Minh Hiếu',
  owner_name_en text not null default 'Minh Hieu Pham',
  headline_vi text not null default 'Full-Stack Web Developer & Kỹ sư Phần mềm',
  headline_en text not null default 'Full-Stack Web Developer & Software Engineer',
  subheadline_vi text not null default 'Kiến tạo trải nghiệm web tốc độ cao, tinh tế và thông minh.',
  subheadline_en text not null default 'Crafting fast, refined, and intelligent web experiences.',
  about_vi text not null default '',
  about_en text not null default '',
  avatar_url text,
  location_vi text not null default 'TP. Thái Nguyên, Việt Nam',
  location_en text not null default 'Thai Nguyen City, Vietnam',
  email text not null default 'phamminhhieu18022004@gmail.com',
  phone text not null default '+84 988 180 204',
  availability_vi text not null default 'Sẵn sàng cho dự án & cơ hội mới',
  availability_en text not null default 'Available for new projects & opportunities',
  cv_vi_url text,
  cv_en_url text,
  social_links jsonb not null default '[]'::jsonb,
  stats jsonb not null default '[]'::jsonb,
  spotify_playlists jsonb not null default '[]'::jsonb,
  default_weather jsonb not null default '{"city":"Thái Nguyên","country":"VN","lat":21.5942,"lon":105.8482,"timezone":"Asia/Ho_Chi_Minh"}'::jsonb,
  chatbot_greeting_vi text not null default 'Xin chào! Mình là trợ lý AI của Phạm Minh Hiếu. Bạn muốn tìm hiểu về kỹ năng, dự án, tải CV hay liên hệ với Hiếu?',
  chatbot_greeting_en text not null default 'Hi there! I am Minh Hieu Pham''s AI assistant. Ask me anything about his skills, projects, CV, or how to get in touch!',
  updated_at timestamptz not null default now()
);

-- 3. Skills & Categories
create table if not exists public.skill_categories (
  id bigint generated always as identity primary key,
  slug text unique not null,
  name_vi text not null,
  name_en text not null default '',
  icon text not null default 'Code2',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.skills (
  id bigint generated always as identity primary key,
  category_id bigint not null references public.skill_categories(id) on delete cascade,
  name text not null,
  level int not null default 85 check (level between 0 and 100),
  years numeric(3,1),
  badge_vi text not null default '',
  badge_en text not null default '',
  icon text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists skills_category_id_idx on public.skills (category_id);

-- 4. Projects
create table if not exists public.projects (
  id bigint generated always as identity primary key,
  slug text unique not null,
  title_vi text not null,
  title_en text not null default '',
  summary_vi text not null,
  summary_en text not null default '',
  content_vi text not null default '',
  content_en text not null default '',
  thumbnail_url text,
  gallery_urls text[] not null default '{}',
  tech_stack text[] not null default '{}',
  demo_url text,
  github_url text,
  role_vi text not null default 'Full-Stack Developer',
  role_en text not null default 'Full-Stack Developer',
  period text not null default '2026',
  is_featured boolean not null default false,
  is_published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Certificates
create table if not exists public.certificates (
  id bigint generated always as identity primary key,
  title_vi text not null,
  title_en text not null default '',
  issuer_vi text not null,
  issuer_en text not null default '',
  issue_date date,
  credential_id text,
  credential_url text,
  image_url text,
  description_vi text not null default '',
  description_en text not null default '',
  skills text[] not null default '{}',
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- 6. Blog Posts, Likes & Comments
create table if not exists public.blog_posts (
  id bigint generated always as identity primary key,
  slug text unique not null,
  title_vi text not null,
  title_en text not null default '',
  excerpt_vi text not null default '',
  excerpt_en text not null default '',
  content_vi text not null default '',
  content_en text not null default '',
  cover_url text,
  category_vi text not null default 'Công nghệ',
  category_en text not null default 'Technology',
  tags text[] not null default '{}',
  reading_minutes int not null default 5,
  is_published boolean not null default true,
  is_featured boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.blog_likes (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.blog_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (post_id, user_id)
);

create index if not exists blog_likes_post_id_idx on public.blog_likes (post_id);
create index if not exists blog_likes_user_id_idx on public.blog_likes (user_id);

create table if not exists public.blog_comments (
  id bigint generated always as identity primary key,
  post_id bigint not null references public.blog_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null,
  author_avatar text,
  content text not null check (char_length(trim(content)) between 1 and 2000),
  is_approved boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists blog_comments_post_id_idx on public.blog_comments (post_id);
create index if not exists blog_comments_user_id_idx on public.blog_comments (user_id);

-- 7. Entertainment & Hobbies
create table if not exists public.hobby_items (
  id bigint generated always as identity primary key,
  category text not null check (category in ('movie', 'book', 'game', 'photo')),
  title_vi text not null,
  title_en text not null default '',
  creator text not null default '',
  rating numeric(2,1) check (rating is null or (rating >= 0 and rating <= 5)),
  review_vi text not null default '',
  review_en text not null default '',
  image_url text,
  external_url text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists public.entertainment_items (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('quote', 'fact', 'quiz')),
  text_vi text not null,
  text_en text not null default '',
  author text not null default '',
  options_vi jsonb not null default '[]'::jsonb,
  options_en jsonb not null default '[]'::jsonb,
  correct_index int,
  explanation_vi text not null default '',
  explanation_en text not null default '',
  tag_vi text not null default 'Công nghệ',
  tag_en text not null default 'Tech',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Contact Messages
create table if not exists public.contact_messages (
  id bigint generated always as identity primary key,
  sender_name text not null check (char_length(trim(sender_name)) between 1 and 120),
  sender_email text not null check (char_length(trim(sender_email)) between 3 and 200),
  sender_phone text,
  subject text not null default '',
  message text not null check (char_length(trim(message)) between 1 and 5000),
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  emailjs_sent boolean not null default false,
  created_at timestamptz not null default now()
);

-- ============================================================
-- Explicit Table Grants for Data API + Enable RLS Everywhere
-- ============================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant usage, select on all sequences in schema public to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.site_settings enable row level security;
alter table public.skill_categories enable row level security;
alter table public.skills enable row level security;
alter table public.projects enable row level security;
alter table public.certificates enable row level security;
alter table public.blog_posts enable row level security;
alter table public.blog_likes enable row level security;
alter table public.blog_comments enable row level security;
alter table public.hobby_items enable row level security;
alter table public.entertainment_items enable row level security;
alter table public.contact_messages enable row level security;

-- ============================================================
-- Row Level Security Policies
-- ============================================================

-- profiles: users only read/edit their own row; admin can read/edit all
create policy "profiles_select_own_or_admin" on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()));

create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id or (select private.is_admin()));

create policy "profiles_update_own_or_admin" on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id or (select private.is_admin()))
  with check ((select auth.uid()) = id or (select private.is_admin()));

-- user_roles: users read own roles; admin manages all
create policy "user_roles_select_own_or_admin" on public.user_roles
  for select to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

create policy "user_roles_admin_insert" on public.user_roles
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "user_roles_admin_update" on public.user_roles
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "user_roles_admin_delete" on public.user_roles
  for delete to authenticated
  using ((select private.is_admin()));

-- site_settings: public read, admin write
create policy "site_settings_public_select" on public.site_settings
  for select to anon, authenticated
  using (true);

create policy "site_settings_admin_insert" on public.site_settings
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "site_settings_admin_update" on public.site_settings
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "site_settings_admin_delete" on public.site_settings
  for delete to authenticated
  using ((select private.is_admin()));

-- skill_categories: public read, admin write
create policy "skill_categories_public_select" on public.skill_categories
  for select to anon, authenticated
  using (true);

create policy "skill_categories_admin_insert" on public.skill_categories
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "skill_categories_admin_update" on public.skill_categories
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "skill_categories_admin_delete" on public.skill_categories
  for delete to authenticated
  using ((select private.is_admin()));

-- skills: public read, admin write
create policy "skills_public_select" on public.skills
  for select to anon, authenticated
  using (true);

create policy "skills_admin_insert" on public.skills
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "skills_admin_update" on public.skills
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "skills_admin_delete" on public.skills
  for delete to authenticated
  using ((select private.is_admin()));

-- projects: anon reads published; authenticated reads published or all if admin
create policy "projects_anon_select" on public.projects
  for select to anon
  using (is_published = true);

create policy "projects_auth_select" on public.projects
  for select to authenticated
  using (is_published = true or (select private.is_admin()));

create policy "projects_admin_insert" on public.projects
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "projects_admin_update" on public.projects
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "projects_admin_delete" on public.projects
  for delete to authenticated
  using ((select private.is_admin()));

-- certificates: public read, admin write
create policy "certificates_public_select" on public.certificates
  for select to anon, authenticated
  using (true);

create policy "certificates_admin_insert" on public.certificates
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "certificates_admin_update" on public.certificates
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "certificates_admin_delete" on public.certificates
  for delete to authenticated
  using ((select private.is_admin()));

-- blog_posts: anon reads published; authenticated reads published or all if admin
create policy "blog_posts_anon_select" on public.blog_posts
  for select to anon
  using (is_published = true);

create policy "blog_posts_auth_select" on public.blog_posts
  for select to authenticated
  using (is_published = true or (select private.is_admin()));

create policy "blog_posts_admin_insert" on public.blog_posts
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "blog_posts_admin_update" on public.blog_posts
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "blog_posts_admin_delete" on public.blog_posts
  for delete to authenticated
  using ((select private.is_admin()));

-- blog_likes: public read counts, authenticated toggle own likes
create policy "blog_likes_public_select" on public.blog_likes
  for select to anon, authenticated
  using (true);

create policy "blog_likes_auth_insert" on public.blog_likes
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "blog_likes_auth_delete" on public.blog_likes
  for delete to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- blog_comments: approved visible to all; authors see own; admin moderates
create policy "blog_comments_anon_select" on public.blog_comments
  for select to anon
  using (is_approved = true);

create policy "blog_comments_auth_select" on public.blog_comments
  for select to authenticated
  using (is_approved = true or (select auth.uid()) = user_id or (select private.is_admin()));

create policy "blog_comments_auth_insert" on public.blog_comments
  for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "blog_comments_admin_update" on public.blog_comments
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "blog_comments_owner_or_admin_delete" on public.blog_comments
  for delete to authenticated
  using ((select auth.uid()) = user_id or (select private.is_admin()));

-- hobby_items: public read, admin write
create policy "hobby_items_public_select" on public.hobby_items
  for select to anon, authenticated
  using (true);

create policy "hobby_items_admin_insert" on public.hobby_items
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "hobby_items_admin_update" on public.hobby_items
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "hobby_items_admin_delete" on public.hobby_items
  for delete to authenticated
  using ((select private.is_admin()));

-- entertainment_items: anon reads active; admin manages all
create policy "entertainment_items_anon_select" on public.entertainment_items
  for select to anon
  using (is_active = true);

create policy "entertainment_items_auth_select" on public.entertainment_items
  for select to authenticated
  using (is_active = true or (select private.is_admin()));

create policy "entertainment_items_admin_insert" on public.entertainment_items
  for insert to authenticated
  with check ((select private.is_admin()));

create policy "entertainment_items_admin_update" on public.entertainment_items
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "entertainment_items_admin_delete" on public.entertainment_items
  for delete to authenticated
  using ((select private.is_admin()));

-- contact_messages: anyone can submit unread message; only admin reads/updates/deletes
create policy "contact_messages_public_insert" on public.contact_messages
  for insert to anon, authenticated
  with check (status = 'unread');

create policy "contact_messages_admin_select" on public.contact_messages
  for select to authenticated
  using ((select private.is_admin()));

create policy "contact_messages_admin_update" on public.contact_messages
  for update to authenticated
  using ((select private.is_admin()))
  with check ((select private.is_admin()));

create policy "contact_messages_admin_delete" on public.contact_messages
  for delete to authenticated
  using ((select private.is_admin()));

-- ============================================================
-- Storage Buckets & Policies (cv, media, avatars)
-- ============================================================
insert into storage.buckets (id, name, public)
values
  ('cv', 'cv', true),
  ('media', 'media', true),
  ('avatars', 'avatars', true)
on conflict (id) do update set public = true;

create policy "storage_public_read" on storage.objects
  for select to anon, authenticated
  using (bucket_id in ('cv', 'media', 'avatars'));

create policy "storage_admin_insert_cv_media" on storage.objects
  for insert to authenticated
  with check (bucket_id in ('cv', 'media') and (select private.is_admin()));

create policy "storage_admin_update_cv_media" on storage.objects
  for update to authenticated
  using (bucket_id in ('cv', 'media') and (select private.is_admin()))
  with check (bucket_id in ('cv', 'media') and (select private.is_admin()));

create policy "storage_admin_delete_cv_media" on storage.objects
  for delete to authenticated
  using (bucket_id in ('cv', 'media') and (select private.is_admin()));

create policy "storage_avatars_insert_own" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'avatars'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin()))
  );

create policy "storage_avatars_update_own" on storage.objects
  for update to authenticated
  using (
    bucket_id = 'avatars'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin()))
  )
  with check (
    bucket_id = 'avatars'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin()))
  );

create policy "storage_avatars_delete_own" on storage.objects
  for delete to authenticated
  using (
    bucket_id = 'avatars'
    and ((storage.foldername(name))[1] = (select auth.uid())::text or (select private.is_admin()))
  );
