export type Lang = 'vi' | 'en';

export interface SocialLink {
  platform: string;
  label: string;
  url: string;
  handle?: string;
}

export interface StatItem {
  value: string;
  label_vi: string;
  label_en: string;
}

export interface SpotifyPlaylist {
  title_vi: string;
  title_en: string;
  embed_url: string;
}

export interface WeatherConfig {
  city: string;
  country?: string;
  lat: number;
  lon: number;
  timezone: string;
}

export interface SiteSettings {
  id: number;
  owner_name_vi: string;
  owner_name_en: string;
  headline_vi: string;
  headline_en: string;
  subheadline_vi: string;
  subheadline_en: string;
  about_vi: string;
  about_en: string;
  avatar_url: string | null;
  location_vi: string;
  location_en: string;
  email: string;
  phone: string;
  availability_vi: string;
  availability_en: string;
  cv_vi_url: string | null;
  cv_en_url: string | null;
  social_links: SocialLink[];
  stats: StatItem[];
  spotify_playlists: SpotifyPlaylist[];
  default_weather: WeatherConfig;
  chatbot_greeting_vi: string;
  chatbot_greeting_en: string;
  updated_at: string;
}

export interface Profile {
  id: string;
  email: string | null;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  bio: string | null;
  telegram_id: string | null;
  phone: string | null;
  preferred_lang: Lang;
  preferred_theme: 'light' | 'dark' | 'system';
  weather_city: string | null;
  weather_lat: number | null;
  weather_lon: number | null;
  weather_timezone: string | null;
  created_at: string;
  updated_at: string;
}

export interface UserRole {
  id: number;
  user_id: string;
  role: 'admin' | 'user';
  created_at: string;
}

export interface SkillCategory {
  id: number;
  slug: string;
  name_vi: string;
  name_en: string;
  icon: string;
  sort_order: number;
  skills?: Skill[];
}

export interface Skill {
  id: number;
  category_id: number;
  name: string;
  level: number;
  years: number | null;
  badge_vi: string;
  badge_en: string;
  icon: string | null;
  sort_order: number;
}

export interface Project {
  id: number;
  slug: string;
  title_vi: string;
  title_en: string;
  summary_vi: string;
  summary_en: string;
  content_vi: string;
  content_en: string;
  thumbnail_url: string | null;
  gallery_urls: string[];
  tech_stack: string[];
  demo_url: string | null;
  github_url: string | null;
  role_vi: string;
  role_en: string;
  period: string;
  is_featured: boolean;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Certificate {
  id: number;
  title_vi: string;
  title_en: string;
  issuer_vi: string;
  issuer_en: string;
  issue_date: string | null;
  credential_id: string | null;
  credential_url: string | null;
  image_url: string | null;
  description_vi: string;
  description_en: string;
  skills: string[];
  sort_order: number;
  created_at: string;
}

export interface BlogPost {
  id: number;
  slug: string;
  title_vi: string;
  title_en: string;
  excerpt_vi: string;
  excerpt_en: string;
  content_vi: string;
  content_en: string;
  cover_url: string | null;
  category_vi: string;
  category_en: string;
  tags: string[];
  reading_minutes: number;
  is_published: boolean;
  is_featured: boolean;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface BlogComment {
  id: number;
  post_id: number;
  user_id: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  is_approved: boolean;
  created_at: string;
}

export interface BlogLike {
  id: number;
  post_id: number;
  user_id: string;
  created_at: string;
}

export interface HobbyItem {
  id: number;
  category: 'movie' | 'book' | 'game' | 'photo';
  title_vi: string;
  title_en: string;
  creator: string;
  rating: number | null;
  review_vi: string;
  review_en: string;
  image_url: string | null;
  external_url: string | null;
  sort_order: number;
  created_at: string;
}

export interface EntertainmentItem {
  id: number;
  kind: 'quote' | 'fact' | 'quiz';
  text_vi: string;
  text_en: string;
  author: string;
  options_vi: string[];
  options_en: string[];
  correct_index: number | null;
  explanation_vi: string;
  explanation_en: string;
  tag_vi: string;
  tag_en: string;
  is_active: boolean;
  created_at: string;
}

export interface ContactMessage {
  id: number;
  sender_name: string;
  sender_email: string;
  sender_phone: string | null;
  subject: string;
  message: string;
  status: 'unread' | 'read' | 'archived';
  emailjs_sent: boolean;
  created_at: string;
}
