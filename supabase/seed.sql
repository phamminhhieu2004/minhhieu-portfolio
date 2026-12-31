-- ============================================================
-- Minh Hieu Portfolio — Bilingual Seed Data (VI / EN)
-- ============================================================

-- 1. Site Settings
insert into public.site_settings (
  id,
  owner_name_vi, owner_name_en,
  headline_vi, headline_en,
  subheadline_vi, subheadline_en,
  about_vi, about_en,
  avatar_url,
  location_vi, location_en,
  email, phone,
  availability_vi, availability_en,
  social_links,
  stats,
  spotify_playlists,
  default_weather,
  chatbot_greeting_vi,
  chatbot_greeting_en
) values (
  1,
  'Phạm Minh Hiếu', 'Minh Hieu Pham',
  'Kỹ sư Phần mềm & Full-Stack Web Developer', 'Software Engineer & Full-Stack Web Developer',
  'Xây dựng các ứng dụng web hiện đại, tối ưu hiệu năng và tích hợp AI thực chiến từ Thái Nguyên, Việt Nam.',
  'Building high-performance, thoughtful, and AI-powered web applications from Thai Nguyen, Vietnam.',
  E'Xin chào! Mình là **Phạm Minh Hiếu**, một lập trình viên Full-Stack đam mê kiến trúc hệ thống web hiện đại, trải nghiệm người dùng tinh tế và các giải pháp tích hợp trí tuệ nhân tạo.\n\nMình chuyên làm việc với hệ sinh thái **TypeScript, Next.js, React, Node.js, PostgreSQL / Supabase** và triển khai hạ tầng đám mây tự động. Mình luôn tin rằng phần mềm tốt nhất là sự giao thoa giữa mã nguồn sạch, tốc độ phản hồi tức thì và giao diện phục vụ đúng nhu cầu con người.',
  E'Hello! I am **Minh Hieu Pham**, a Full-Stack Web Developer passionate about modern web architecture, refined user interfaces, and practical AI integrations.\n\nI specialize in the **TypeScript, Next.js, React, Node.js, and PostgreSQL / Supabase** ecosystem alongside automated cloud deployments. I believe great software lives at the intersection of clean engineering, instant responsiveness, and human-centered design.',
  '/images/avatar-illustration.jpg',
  'TP. Thái Nguyên, Việt Nam', 'Thai Nguyen City, Vietnam',
  'phamminhhieu18022004@gmail.com', '+84 988 180 204',
  'Sẵn sàng hợp tác dự án & cơ hội mới', 'Open to collaborations & new opportunities',
  '[
    {"platform":"github","label":"GitHub","url":"https://github.com/phamminhhieu2004","handle":"@phamminhhieu2004"},
    {"platform":"linkedin","label":"LinkedIn","url":"https://linkedin.com/in/phamminhhieu2004","handle":"Minh Hieu Pham"},
    {"platform":"telegram","label":"Telegram","url":"https://t.me/phamminhhieu2004","handle":"@phamminhhieu2004"},
    {"platform":"facebook","label":"Facebook","url":"https://facebook.com/phamminhhieu2004","handle":"Phạm Minh Hiếu"}
  ]'::jsonb,
  '[
    {"value":"3+","label_vi":"Năm kinh nghiệm Web","label_en":"Years Web Experience"},
    {"value":"15+","label_vi":"Dự án hoàn thiện","label_en":"Completed Projects"},
    {"value":"99%","label_vi":"Điểm hiệu năng Lighthouse","label_en":"Lighthouse Performance"},
    {"value":"24/7","label_vi":"Trợ lý AI trực tuyến","label_en":"Live AI Assistant"}
  ]'::jsonb,
  '[
    {"title_vi":"Lofi Coding & Tập trung sâu","title_en":"Lofi Coding & Deep Focus","embed_url":"https://open.spotify.com/embed/playlist/0vvXsWCC9xrXsKd4FyS8kM?utm_source=generator&theme=0"},
    {"title_vi":"Jazz Quán Cafe Mưa","title_en":"Rainy Cafe Jazz","embed_url":"https://open.spotify.com/embed/playlist/37i9dQZF1DX4sWSpwq3LiO?utm_source=generator&theme=0"},
    {"title_vi":"Synthwave Đêm Khuya","title_en":"Late Night Synthwave","embed_url":"https://open.spotify.com/embed/playlist/37i9dQZF1DXdLEN7aqioXM?utm_source=generator&theme=0"}
  ]'::jsonb,
  '{"city":"Thái Nguyên","country":"VN","lat":21.5942,"lon":105.8482,"timezone":"Asia/Ho_Chi_Minh"}'::jsonb,
  'Xin chào! Mình là trợ lý AI của Phạm Minh Hiếu. Bạn muốn hỏi về kỹ năng, dự án tiêu biểu, tải CV hay liên hệ với Hiếu?',
  'Hi! I am Minh Hieu Pham''s AI assistant. Would you like to explore his skills, featured projects, download his CV, or get in touch?'
)
on conflict (id) do update set
  owner_name_vi = excluded.owner_name_vi,
  owner_name_en = excluded.owner_name_en,
  headline_vi = excluded.headline_vi,
  headline_en = excluded.headline_en,
  subheadline_vi = excluded.subheadline_vi,
  subheadline_en = excluded.subheadline_en,
  about_vi = excluded.about_vi,
  about_en = excluded.about_en,
  avatar_url = excluded.avatar_url,
  social_links = excluded.social_links,
  stats = excluded.stats,
  spotify_playlists = excluded.spotify_playlists,
  default_weather = excluded.default_weather,
  updated_at = now();

-- 2. Skill Categories & Skills
delete from public.skill_categories;

with inserted_cats as (
  insert into public.skill_categories (slug, name_vi, name_en, icon, sort_order)
  values
    ('frontend', 'Frontend & Giao diện', 'Frontend & UI Engineering', 'Layout', 1),
    ('backend', 'Backend & Cơ sở dữ liệu', 'Backend & Databases', 'Database', 2),
    ('cloud-ai', 'Đám mây, DevOps & AI', 'Cloud, DevOps & AI', 'Cpu', 3),
    ('workflow', 'Quy trình & Kỹ năng mềm', 'Workflow & Soft Skills', 'Compass', 4)
  returning id, slug
)
insert into public.skills (category_id, name, level, years, badge_vi, badge_en, sort_order)
select c.id, s.name, s.level, s.years, s.badge_vi, s.badge_en, s.sort_order
from inserted_cats c
join (
  values
    ('frontend', 'Next.js (App Router)', 94, 3.0, 'Chuyên sâu', 'Expert', 1),
    ('frontend', 'TypeScript & React 19', 92, 3.0, 'Chuyên sâu', 'Expert', 2),
    ('frontend', 'Tailwind CSS & Responsive UI', 95, 3.5, 'Chuyên sâu', 'Expert', 3),
    ('frontend', 'Framer Motion & Web Animations', 88, 2.5, 'Thành thạo', 'Advanced', 4),
    ('backend', 'Supabase (Auth, RLS, Storage)', 93, 2.5, 'Chuyên sâu', 'Expert', 1),
    ('backend', 'PostgreSQL & Schema Design', 90, 3.0, 'Thành thạo', 'Advanced', 2),
    ('backend', 'Node.js & REST / GraphQL APIs', 89, 3.0, 'Thành thạo', 'Advanced', 3),
    ('backend', 'Redis & Caching Architecture', 82, 2.0, 'Vững vàng', 'Proficient', 4),
    ('cloud-ai', 'Google Gemini SDK & RAG Agents', 90, 1.5, 'Thành thạo', 'Advanced', 1),
    ('cloud-ai', 'Netlify, Vercel & Cloudflare', 92, 3.0, 'Chuyên sâu', 'Expert', 2),
    ('cloud-ai', 'Docker & GitHub Actions CI/CD', 85, 2.0, 'Thành thạo', 'Advanced', 3),
    ('cloud-ai', 'Linux Server & Bảo mật Web', 84, 2.5, 'Thành thạo', 'Advanced', 4),
    ('workflow', 'Thiết kế Hệ thống & Clean Code', 90, 3.0, 'Thành thạo', 'Advanced', 1),
    ('workflow', 'Tối ưu SEO & Core Web Vitals', 92, 3.0, 'Chuyên sâu', 'Expert', 2),
    ('workflow', 'Làm việc nhóm Agile / Git Flow', 91, 3.0, 'Thành thạo', 'Advanced', 3),
    ('workflow', 'Đọc hiểu tài liệu Anh - Việt', 89, 4.0, 'Song ngữ', 'Bilingual', 4)
) as s(cat_slug, name, level, years, badge_vi, badge_en, sort_order)
on c.slug = s.cat_slug;

-- 3. Projects
delete from public.projects;

insert into public.projects (
  slug, title_vi, title_en, summary_vi, summary_en, content_vi, content_en,
  thumbnail_url, tech_stack, demo_url, github_url, role_vi, role_en, period, is_featured, is_published, sort_order
) values
(
  'nexus-ai-workspace',
  'Nexus AI Workspace — Nền tảng Quản lý Tri thức Thông minh',
  'Nexus AI Workspace — Intelligent Knowledge Platform',
  'Không gian ghi chú Markdown thời gian thực tích hợp tìm kiếm ngữ nghĩa AI, phân quyền nhóm với Supabase RLS và đồng bộ tức thì.',
  'Real-time Markdown workspace featuring AI semantic search, team access control via Supabase RLS, and instant sync.',
  E'## Bài toán & Giải pháp\n\nNexus AI Workspace giúp các nhóm kỹ thuật lưu trữ tài liệu, biên bản họp và đoạn mã chuẩn trên một nền tảng duy nhất.\n\n### Điểm nhấn kỹ thuật\n- **Kiến trúc Server-First** với Next.js App Router giúp thời gian tải trang đầu dưới `350ms`.\n- **Bảo mật cấp dòng (Row-Level Security)** trên PostgreSQL tách biệt hoàn toàn dữ liệu giữa các không gian làm việc.\n- **Trợ lý AI ngữ cảnh** tóm tắt tài liệu dài và trích dẫn nguồn chính xác.',
  E'## Problem & Solution\n\nNexus AI Workspace unifies technical documentation, meeting notes, and reusable code snippets in a single collaborative hub.\n\n### Technical Highlights\n- **Server-First Architecture** on Next.js App Router delivering sub-`350ms` initial page loads.\n- **PostgreSQL Row-Level Security** enforcing strict multi-tenant workspace isolation.\n- **Contextual AI Copilot** summarizing long documents with verifiable citations.',
  '/images/project-nexus.jpg',
  ARRAY['Next.js', 'TypeScript', 'Supabase', 'Gemini AI', 'Tailwind CSS'],
  'https://github.com/phamminhhieu2004',
  'https://github.com/phamminhhieu2004',
  'Kiến trúc sư & Full-Stack Lead',
  'Architect & Full-Stack Lead',
  '2026',
  true, true, 1
),
(
  'chon-coffee-commerce',
  'Chồn Coffee — Hệ sinh thái Thương mại & Đặt bàn Trực tuyến',
  'Chon Coffee — Specialty Coffee Commerce & Booking Platform',
  'Ứng dụng web đặt đồ uống, tích điểm thành viên và quản lý đơn hàng theo thời gian thực với giao diện bản địa tinh tế.',
  'Specialty coffee ordering, member loyalty program, and real-time order dashboard with a warm artisanal aesthetic.',
  E'## Tổng quan dự án\n\nXây dựng trải nghiệm mua sắm cà phê đặc sản Việt Nam mượt mà trên cả điện thoại và máy tính để bàn.\n\n### Tính năng chính\n- Thực đơn tuỳ biến mức đường/đá/topping tính giá trực tiếp.\n- Theo dõi trạng thái pha chế thời gian thực qua Supabase Realtime.\n- Bảng điều khiển doanh thu & tồn kho cho quản lý cửa hàng.',
  E'## Overview\n\nDesigned a seamless specialty Vietnamese coffee ordering experience tailored for both mobile commuters and desktop browsers.\n\n### Key Features\n- Customizable drink modifiers with live price calculation.\n- Real-time brewing status updates powered by Supabase Realtime.\n- Store manager analytics for daily revenue and inventory.',
  '/images/project-coffee.jpg',
  ARRAY['React', 'Next.js', 'PostgreSQL', 'Tailwind CSS', 'Framer Motion'],
  'https://github.com/phamminhhieu2004',
  'https://github.com/phamminhhieu2004',
  'Full-Stack Developer',
  'Full-Stack Developer',
  '2025 - 2026',
  true, true, 2
),
(
  'vietnam-history-atlas',
  'Bản đồ Lịch sử Việt Nam Tương tác',
  'Interactive Vietnam History Atlas',
  'Trực quan hoá các giai đoạn lịch sử, nhân vật và địa danh Việt Nam qua dòng thời gian tương tác và trắc nghiệm kiến thức.',
  'Visualizing Vietnamese historical eras, figures, and landmarks through an interactive timeline and educational quizzes.',
  E'## Cảm hứng xây dựng\n\nBiến việc học và tra cứu lịch sử Việt Nam trở nên sinh động, dễ nhớ nhờ bản đồ số và dòng thời gian trực quan.\n\n### Công nghệ áp dụng\n- Tối ưu hoá dữ liệu lớn với Static & Incremental Rendering.\n- Hệ thống câu hỏi ôn tập chấm điểm tức thì.',
  E'## Inspiration\n\nMaking Vietnamese history engaging and memorable through digital cartography and interactive timelines.\n\n### Engineering\n- Optimized static and incremental rendering for instant era switching.\n- Built-in interactive quiz engine with detailed historical explanations.',
  '/images/project-atlas.jpg',
  ARRAY['TypeScript', 'Next.js', 'Tailwind CSS', 'Supabase'],
  'https://github.com/phamminhhieu2004',
  'https://github.com/phamminhhieu2004',
  'Creator & Frontend Engineer',
  'Creator & Frontend Engineer',
  '2025',
  true, true, 3
);

-- 4. Certificates
delete from public.certificates;

insert into public.certificates (
  title_vi, title_en, issuer_vi, issuer_en, issue_date, credential_id, credential_url, image_url,
  description_vi, description_en, skills, sort_order
) values
(
  'Kiến trúc Ứng dụng Full-Stack & Bảo mật Đám mây Hiện đại',
  'Modern Full-Stack Application Architecture & Cloud Security',
  'Meta / Coursera Professional Certificate',
  'Meta / Coursera Professional Certificate',
  '2026-06-15',
  'PMH-FS-2026-01',
  'https://github.com/phamminhhieu2004',
  '/images/project-nexus.jpg',
  'Hoàn thành chương trình chuyên sâu về thiết kế REST API, kiến trúc React/Next.js, tối ưu hoá PostgreSQL và kiểm thử bảo mật ứng dụng web.',
  'Completed intensive specialization covering REST API design, React/Next.js architecture, PostgreSQL optimization, and web security auditing.',
  ARRAY['Next.js', 'React', 'PostgreSQL', 'Security'],
  1
),
(
  'Phát triển Ứng dụng AI tạo sinh với Google Gemini',
  'Generative AI Application Development with Google Gemini',
  'Google Cloud Skills Boost',
  'Google Cloud Skills Boost',
  '2026-09-20',
  'GCP-GENAI-2026',
  'https://aistudio.google.com',
  '/images/project-atlas.jpg',
  'Thiết kế hệ thống hội thoại nhiều lượt, RAG kết nối dữ liệu doanh nghiệp và tối ưu độ trễ phản hồi với Gemini SDK.',
  'Designing multi-turn conversational agents, enterprise data grounding (RAG), and low-latency streaming with the Gemini SDK.',
  ARRAY['Gemini API', 'TypeScript', 'Prompt Engineering', 'RAG'],
  2
),
(
  'Thiết kế Cơ sở dữ liệu PostgreSQL & Row-Level Security',
  'PostgreSQL Database Engineering & Row-Level Security',
  'Supabase & Postgres Community',
  'Supabase & Postgres Community',
  '2025-11-10',
  'SUPA-PG-2025',
  'https://supabase.com',
  '/images/project-coffee.jpg',
  'Chứng nhận thực hành chuẩn hoá lược đồ dữ liệu, lập chỉ mục hiệu năng cao và thiết lập chính sách bảo mật RLS đa vai trò.',
  'Practical certification in relational schema normalization, high-performance indexing, and multi-role RLS policy design.',
  ARRAY['PostgreSQL', 'Supabase', 'RLS', 'SQL'],
  3
);

-- 5. Blog Posts
delete from public.blog_posts;

insert into public.blog_posts (
  slug, title_vi, title_en, excerpt_vi, excerpt_en, content_vi, content_en,
  cover_url, category_vi, category_en, tags, reading_minutes, is_published, is_featured, published_at
) values
(
  'toi-uu-bao-mat-supabase-rls-cho-nextjs',
  'Thiết kế Bảo mật Supabase RLS Hiệu năng cao cho Ứng dụng Next.js',
  'Designing High-Performance Supabase RLS Security for Next.js Apps',
  'Những sai lầm phổ biến khi viết Row-Level Security trên PostgreSQL và cách tăng tốc truy vấn gấp 10 lần với subquery caching.',
  'Common pitfalls when writing PostgreSQL Row-Level Security policies and how to speed up queries 10x with subquery caching.',
  E'## Vì sao không nên chỉ lọc dữ liệu ở tầng giao diện?\n\nKhi sử dụng Supabase trong các ứng dụng web hiện đại, khóa `publishable` được gửi xuống trình duyệt để làm việc trực tiếp với Data API. Điều đó có nghĩa là **Row-Level Security (RLS)** chính là bức tường bảo vệ cốt lõi của cơ sở dữ liệu.\n\n### 1. Không bao giờ dùng `user_metadata` để phân quyền\n`raw_user_meta_data` có thể bị chính người dùng chỉnh sửa qua hàm `supabase.auth.updateUser()`. Thay vào đó, hãy tạo bảng `public.user_roles` độc lập chỉ cho phép Admin thay đổi.\n\n### 2. Bọc `auth.uid()` trong `(select auth.uid())`\nNếu viết trực tiếp `using (auth.uid() = user_id)`, Postgres có thể gọi lại hàm này trên từng dòng dữ liệu. Khi bọc trong subquery:\n\n```sql\ncreate policy "blog_likes_auth_insert"\non public.blog_likes\nfor insert to authenticated\nwith check ((select auth.uid()) = user_id);\n```\n\nPostgres sẽ cache kết quả dưới dạng `InitPlan` chỉ chạy đúng **1 lần duy nhất** cho toàn bộ câu truy vấn, giúp tốc độ nhanh hơn hàng chục lần trên bảng lớn!\n\n### 3. Luôn đánh Index cho cột khoá ngoại\nPostgres không tự động tạo chỉ mục cho cột `references`. Hãy luôn thêm `create index` cho `user_id` và `post_id` để các thao tác `JOIN` và `ON DELETE CASCADE` diễn ra tức thì.',
  E'## Why Application-Level Filtering Is Never Enough\n\nWhen building with Supabase, your `publishable` key lives in the browser to talk directly to the Data API. That makes **PostgreSQL Row-Level Security (RLS)** your true security boundary.\n\n### 1. Never Trust `user_metadata` for Authorization\n`raw_user_meta_data` can be modified by end users via `supabase.auth.updateUser()`. Always store roles in a dedicated `public.user_roles` table protected by strict RLS.\n\n### 2. Wrap `auth.uid()` in `(select auth.uid())`\nCalling `using (auth.uid() = user_id)` directly can evaluate the function once per scanned row. Wrapping it in a scalar subquery:\n\n```sql\ncreate policy "blog_likes_auth_insert"\non public.blog_likes\nfor insert to authenticated\nwith check ((select auth.uid()) = user_id);\n```\n\nallows the Postgres planner to cache the value as an `InitPlan` once per query—dramatically improving throughput!\n\n### 3. Always Index Foreign Keys\nPostgres does not automatically index foreign key columns. Adding explicit B-tree indexes on `user_id` and `post_id` keeps `JOIN`s and `ON DELETE CASCADE` fast.',
  '/images/project-nexus.jpg',
  'Kiến trúc Backend',
  'Backend Architecture',
  ARRAY['Supabase', 'PostgreSQL', 'Next.js', 'Security'],
  5, true, true, now() - interval '3 days'
),
(
  'xay-dung-khong-gian-lam-viec-tap-trung-cho-lap-trinh-vien',
  'Nghệ thuật Deep Work: Tôi Tối ưu Góc Làm việc Số tại Thái Nguyên Như Thế Nào',
  'The Art of Deep Work: How I Crafted My Digital Coding Flow in Thai Nguyen',
  'Kết hợp nhịp Pomodoro, âm thanh mưa rơi nhẹ và kiến trúc giao diện tối giản để duy trì sự tập trung sâu khi lập trình.',
  'Combining Pomodoro cycles, gentle rain ambience, and distraction-free tooling to sustain deep focus during complex coding sessions.',
  E'## Lập trình không chỉ là gõ phím\n\nNhững dòng code sạch nhất thường ra đời trong trạng thái **Flow** — khi tâm trí không bị ngắt quãng bởi hàng chục thông báo vụn vặt.\n\n### Ba thói quen giữ nhịp năng suất mỗi ngày của mình\n1. **Chu kỳ 25/5 linh hoạt**: Khởi động bằng 25 phút Pomodoro để vượt qua sức ỳ ban đầu; khi đã vào guồng kiến trúc khó, có thể kéo dài lên 50 phút.\n2. **Âm thanh nền tần số ổn định**: Tiếng mưa rơi hoặc tiếng ồn trắng quán cafe kết hợp một playlist Lofi không lời giúp não bộ lọc bỏ tiếng ồn xung quanh hiệu quả.\n3. **Ghi chép quyết định kỹ thuật**: Trước khi viết code, luôn phác thảo sơ đồ luồng dữ liệu ngắn gọn:\n\n```typescript\ntype FocusSession = {\n  goal: string;\n  durationMinutes: 25 | 50;\n  ambientMix: { rain: number; cafe: number; fire: number };\n};\n```\n\nBạn có thể trải nghiệm ngay bộ công cụ Chill & Pomodoro này tại mục **Giải trí** trên chính trang web này!',
  E'## Software Engineering Is Mental Clarity\n\nOur cleanest architectures emerge in a state of **Flow**—when attention stays unbroken by constant context switching.\n\n### Three Daily Habits That Anchor My Productivity\n1. **Adaptive 25/5 Cycles**: Start with a 25-minute Pomodoro sprint to beat inertia; extend to 50 minutes once deep in complex problem solving.\n2. **Steady Ambient Soundscapes**: Mixing soft rain or cafe hum with instrumental Lofi tracks masks environmental distractions naturally.\n3. **Write Design Notes Before Code**: Sketching data boundaries first saves hours of refactoring:\n\n```typescript\ntype FocusSession = {\n  goal: string;\n  durationMinutes: 25 | 50;\n  ambientMix: { rain: number; cafe: number; fire: number };\n};\n```\n\nYou can try this exact Spotify + Pomodoro + Ambient Mixer setup right inside the **Entertainment** hub on this site!',
  '/images/project-coffee.jpg',
  'Góc Cá Nhân',
  'Personal Notes',
  ARRAY['Productivity', 'Deep Work', 'Developer Life'],
  4, true, false, now() - interval '1 day'
);

-- 6. Hobby Items
delete from public.hobby_items;

insert into public.hobby_items (
  category, title_vi, title_en, creator, rating, review_vi, review_en, image_url, sort_order
) values
(
  'movie',
  'Interstellar — Hố Đen Tử Thần',
  'Interstellar',
  'Christopher Nolan',
  5.0,
  'Tác phẩm điện ảnh khoa học viễn tưởng tuyệt đẹp về thời gian, vũ trụ và tình cảm gia đình vượt qua mọi chiều không gian.',
  'A breathtaking sci-fi masterpiece blending relativistic physics, Hans Zimmer''s organ score, and timeless human connection.',
  '/images/project-atlas.jpg',
  1
),
(
  'movie',
  'The Social Network',
  'The Social Network',
  'David Fincher',
  4.8,
  'Nhịp phim sắc sảo, nhạc nền cuốn hút — luôn truyền cảm hứng ngồi vào bàn code mỗi khi xem lại.',
  'Razor-sharp dialogue and Trent Reznor''s soundtrack—never fails to spark a late-night coding sprint.',
  '/images/project-nexus.jpg',
  2
),
(
  'book',
  'Designing Data-Intensive Applications',
  'Designing Data-Intensive Applications',
  'Martin Kleppmann',
  5.0,
  'Cuốn sách gối đầu giường giúp hiểu sâu bản chất của cơ sở dữ liệu, phân tán, indexing và độ tin cậy hệ thống.',
  'The definitive guide to understanding database internals, distributed consensus, indexing, and system reliability.',
  '/images/project-nexus.jpg',
  3
),
(
  'book',
  'Clean Architecture',
  'Clean Architecture',
  'Robert C. Martin',
  4.7,
  'Những nguyên lý bất biến về phân tách ranh giới phần mềm để dự án dễ mở rộng và bảo trì lâu dài.',
  'Timeless principles on separating software boundaries so codebases remain adaptable over years.',
  '/images/project-coffee.jpg',
  4
),
(
  'game',
  'Stardew Valley',
  'Stardew Valley',
  'ConcernedApe',
  4.9,
  'Tựa game indie thư giãn tuyệt vời cuối tuần — cũng là minh chứng đáng ngưỡng mộ cho sức sáng tạo của một lập trình viên độc lập.',
  'The ultimate weekend comfort game—and an inspiring testament to solo indie developer craftsmanship.',
  '/images/project-coffee.jpg',
  5
),
(
  'photo',
  'Bình minh đồi chè Tân Cương — Thái Nguyên',
  'Dawn Mist over Tan Cuong Tea Hills — Thai Nguyen',
  'Phạm Minh Hiếu',
  5.0,
  'Khoảnh khắc sương sớm trong trẻo trên quê hương Thái Nguyên trước giờ bắt đầu một ngày làm việc mới.',
  'Crisp morning mist rolling across the famous tea hills of my hometown Thai Nguyen before a day of coding.',
  '/images/avatar-illustration.jpg',
  6
);

-- 7. Entertainment Items (Quotes, Fun Facts & Interactive Quizzes)
delete from public.entertainment_items;

insert into public.entertainment_items (
  kind, text_vi, text_en, author, options_vi, options_en, correct_index, explanation_vi, explanation_en, tag_vi, tag_en
) values
(
  'quote',
  'Sự đơn giản là đỉnh cao của sự tinh tế. Hãy làm cho mọi thứ đơn giản nhất có thể, nhưng không đơn giản hơn thế.',
  'Simplicity is prerequisite for reliability. Make things as simple as possible, yet deeply purposeful.',
  'Edsger W. Dijkstra',
  '[]'::jsonb, '[]'::jsonb, null, '', '', 'Triết lý Kỹ thuật', 'Engineering Philosophy'
),
(
  'quote',
  'Đầu tiên hãy giải quyết bài toán bằng tư duy rõ ràng. Sau đó mới viết code.',
  'First, solve the problem with clear thinking. Then, write the code.',
  'John Johnson',
  '[]'::jsonb, '[]'::jsonb, null, '', '', 'Lập trình', 'Programming'
),
(
  'quote',
  'Code được đọc nhiều lần hơn rất nhiều so với số lần nó được viết ra.',
  'Code is read far more often than it is written.',
  'Guido van Rossum',
  '[]'::jsonb, '[]'::jsonb, null, '', '', 'Clean Code', 'Clean Code'
),
(
  'fact',
  'Thái Nguyên không chỉ nổi tiếng là "Đệ nhất danh trà" tại Việt Nam mà còn là một trong những trung tâm đại học & công nghệ lớn nhất vùng Trung du miền núi phía Bắc!',
  'Thai Nguyen is renowned not only as Vietnam''s premier green tea capital ("First Famous Tea") but also as one of Northern Vietnam''s largest university and technology hubs!',
  'Thái Nguyên Discovery',
  '[]'::jsonb, '[]'::jsonb, null, '', '', 'Quê hương', 'Hometown'
),
(
  'fact',
  'Lỗi máy tính ("bug") đầu tiên được ghi nhận năm 1947 là một con bướm đêm thật sự mắc kẹt trong rơ-le của siêu máy tính Harvard Mark II.',
  'The famous 1947 computer "bug" log entry featured an actual moth taped into the Harvard Mark II logbook by Grace Hopper''s team.',
  'Lịch sử Máy tính',
  '[]'::jsonb, '[]'::jsonb, null, '', '', 'Thú vị', 'Fun Fact'
),
(
  'quiz',
  'Trong PostgreSQL / Supabase RLS, cách viết nào giúp tránh việc gọi lại hàm auth.uid() trên từng dòng dữ liệu?',
  'In PostgreSQL / Supabase RLS, which pattern caches auth.uid() once per query instead of evaluating it per row?',
  '',
  '["auth.uid() == user_id", "(select auth.uid()) = user_id", "auth.role() = user_id", "current_user = user_id"]'::jsonb,
  '["auth.uid() == user_id", "(select auth.uid()) = user_id", "auth.role() = user_id", "current_user = user_id"]'::jsonb,
  1,
  'Bọc trong subquery (select auth.uid()) giúp trình tối ưu của Postgres tạo InitPlan và lưu kết quả dùng cho toàn bộ truy vấn.',
  'Wrapping auth.uid() in a scalar subquery (select auth.uid()) lets the Postgres planner cache it via an InitPlan for the entire query.',
  'Đố vui SQL', 'SQL Quiz'
),
(
  'quiz',
  'Mã trạng thái HTTP nào biểu thị "I''m a teapot" (Tôi là ấm pha trà — rất hợp với trà Thái Nguyên)?',
  'Which famous RFC 2324 HTTP status code stands for "I''m a teapot"—fitting for Thai Nguyen tea?',
  '',
  '["HTTP 404", "HTTP 418", "HTTP 429", "HTTP 451"]'::jsonb,
  '["HTTP 404", "HTTP 418", "HTTP 429", "HTTP 451"]'::jsonb,
  1,
  'HTTP 418 I''m a teapot ra đời từ chuẩn vui HTCPCP (Hyper Text Coffee Pot Control Protocol) năm 1998!',
  'HTTP 418 I''m a teapot was defined in RFC 2324 (Hyper Text Coffee Pot Control Protocol) in 1998!',
  'Đố vui Web', 'Web Trivia'
),
(
  'quiz',
  'Phần tử HTML gốc nào hỗ trợ mở hộp thoại modal kèm lớp phủ ::backdrop và phím Esc tự động mà không cần tự bẫy focus bằng JS?',
  'Which native HTML element provides modal top-layer rendering, ::backdrop, and Esc dismissal without manual focus-trap JS?',
  '',
  '["<modal>", "<popup>", "<dialog>", "<overlay>"]'::jsonb,
  '["<modal>", "<popup>", "<dialog>", "<overlay>"]'::jsonb,
  2,
  'Thẻ <dialog> khi mở bằng showModal() tự động đưa hộp thoại lên top-layer, khoá tương tác nền và xử lý phím Esc chuẩn trợ năng.',
  'The native <dialog> element opened via showModal() automatically promotes to the top layer, makes background content inert, and handles Esc.',
  'Đố vui HTML', 'HTML Quiz'
);
