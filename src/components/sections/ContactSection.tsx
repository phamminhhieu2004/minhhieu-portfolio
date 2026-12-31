'use client';

import React, { useState } from 'react';
import emailjs from '@emailjs/browser';
import {
  Mail,
  Phone,
  MapPin,
  Send,
  Globe,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowUpRight,
} from 'lucide-react';
import {
  GithubIcon as Github,
  LinkedinIcon as Linkedin,
  FacebookIcon as Facebook,
} from '@/components/ui/BrandIcons';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import { createClient } from '@/lib/supabase/client';
import type { SiteSettings, SocialLink } from '@/types/database';

function SocialIcon({ platform }: { platform: string }) {
  const p = platform.toLowerCase();
  if (p.includes('github')) return <Github className="h-4 w-4" />;
  if (p.includes('linkedin')) return <Linkedin className="h-4 w-4" />;
  if (p.includes('facebook')) return <Facebook className="h-4 w-4" />;
  if (p.includes('telegram')) return <Send className="h-4 w-4" />;
  return <Globe className="h-4 w-4" />;
}

export default function ContactSection({
  settings,
}: {
  settings: SiteSettings | null;
}) {
  const { lang, t } = useApp();
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [senderPhone, setSenderPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
  } | null>(null);

  const socials: SocialLink[] = settings?.social_links || [];

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    let emailjsDelivered = false;
    const serviceId = process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID;
    const templateId = process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID;
    const publicKey = process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY;

    try {
      // 1. Send via EmailJS when configured
      if (serviceId && templateId && publicKey) {
        try {
          await emailjs.send(
            serviceId,
            templateId,
            {
              from_name: senderName.trim(),
              from_email: senderEmail.trim(),
              phone: senderPhone.trim(),
              subject: subject.trim() || 'Portfolio Contact',
              message: message.trim(),
              to_name: settings?.owner_name_vi || 'Phạm Minh Hiếu',
            },
            { publicKey }
          );
          emailjsDelivered = true;
        } catch {
          // Continue saving reliably to Supabase Inbox even if EmailJS fails
        }
      }

      // 2. Always persist message in Supabase contact_messages for Admin Inbox
      const supabase = createClient();
      const { error } = await supabase.from('contact_messages').insert({
        sender_name: senderName.trim(),
        sender_email: senderEmail.trim(),
        sender_phone: senderPhone.trim() || null,
        subject: subject.trim(),
        message: message.trim(),
        status: 'unread',
        emailjs_sent: emailjsDelivered,
      });

      if (error) throw error;

      setSenderName('');
      setSenderEmail('');
      setSenderPhone('');
      setSubject('');
      setMessage('');
      setFeedback({ type: 'success', text: t.contact.sentSuccess });
    } catch (err) {
      setFeedback({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : lang === 'vi'
              ? 'Không thể gửi tin nhắn lúc này.'
              : 'Unable to send message right now.',
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section id="contact" className="scroll-mt-24">
      <div className="mb-6">
        <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
          {t.sections.contactTitle}
        </h2>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          {t.sections.contactSub}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left: Direct Phone, Email, Location & Social Accounts */}
        <div className="bento-card flex flex-col justify-between p-6 lg:col-span-5">
          <div>
            <h3 className="text-base font-bold">{t.contact.directInfo}</h3>
            <div className="mt-4 space-y-3 text-sm">
              <a
                href={`tel:${(settings?.phone || '+84988180204').replace(/\s+/g, '')}`}
                className="flex items-center gap-3 rounded-xl bg-[var(--bg-muted)] p-3 transition hover:text-[var(--accent-primary)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <Phone className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {t.contact.phoneLabel}
                  </div>
                  <div className="font-semibold">
                    {settings?.phone || '+84 988 180 204'}
                  </div>
                </div>
              </a>

              <a
                href={`mailto:${settings?.email || 'phamminhhieu18022004@gmail.com'}`}
                className="flex items-center gap-3 rounded-xl bg-[var(--bg-muted)] p-3 transition hover:text-[var(--accent-primary)]"
              >
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <Mail className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="text-xs text-[var(--text-secondary)]">
                    {t.contact.emailLabel}
                  </div>
                  <div className="truncate font-semibold">
                    {settings?.email || 'phamminhhieu18022004@gmail.com'}
                  </div>
                </div>
              </a>

              <div className="flex items-center gap-3 rounded-xl bg-[var(--bg-muted)] p-3">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent-soft)] text-[var(--accent-primary)]">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {t.contact.locationLabel}
                  </div>
                  <div className="font-semibold">
                    {pickLang(settings, 'location', lang) ||
                      'TP. Thái Nguyên, Việt Nam'}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {socials.length > 0 && (
            <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
              <div className="mb-3 text-xs font-semibold tracking-wider text-[var(--text-secondary)] uppercase">
                {lang === 'vi' ? 'Mạng xã hội' : 'Social Profiles'}
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {socials.map((s, idx) => (
                  <a
                    key={idx}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2.5 text-xs font-medium transition hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
                  >
                    <span className="flex items-center gap-2 truncate">
                      <SocialIcon platform={s.platform} />
                      <span className="truncate">{s.label}</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Contact Form (EmailJS + Supabase) */}
        <form
          onSubmit={handleSubmit}
          className="bento-card space-y-4 p-6 lg:col-span-7"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-name"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.contact.yourName} *
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={senderName}
                onChange={(e) => setSenderName(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="contact-email"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.contact.yourEmail} *
              </label>
              <input
                id="contact-email"
                type="email"
                required
                value={senderEmail}
                onChange={(e) => setSenderEmail(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="contact-phone"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.contact.yourPhone}
              </label>
              <input
                id="contact-phone"
                type="tel"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                placeholder="+84 ..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
            <div>
              <label
                htmlFor="contact-subject"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.contact.subject}
              </label>
              <input
                id="contact-subject"
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-primary)]"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="contact-message"
              className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
            >
              {t.contact.message} *
            </label>
            <textarea
              id="contact-message"
              required
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2.5 text-sm outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          {feedback && (
            <div
              className={`flex items-center gap-2 rounded-xl border p-3 text-xs ${
                feedback.type === 'success'
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="h-4 w-4 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 shrink-0" />
              )}
              <span>{feedback.text}</span>
            </div>
          )}

          <button
            type="submit"
            id="contact-submit-btn"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>
              {submitting ? t.contact.sending : t.contact.sendBtn}
            </span>
          </button>
        </form>
      </div>
    </section>
  );
}
