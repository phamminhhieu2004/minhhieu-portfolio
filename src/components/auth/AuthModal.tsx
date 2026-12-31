'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Mail,
  Phone,
  Send,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  User as UserIcon,
  ShieldCheck,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { useApp } from '@/contexts/AppContext';

declare global {
  interface Window {
    onTelegramAuth?: (user: Record<string, unknown>) => void;
  }
}

export default function AuthModal() {
  const { authModalOpen, closeAuthModal, t, lang, refreshAuth } = useApp();
  const supabase = useMemo(() => createClient(), []);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const telegramContainerRef = useRef<HTMLDivElement>(null);

  const [activeTab, setActiveTab] = useState<'email' | 'phone' | 'telegram'>(
    'email'
  );
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [phone, setPhone] = useState('+84');
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');

  const [loading, setLoading] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);

  const telegramBotUsername =
    process.env.NEXT_PUBLIC_TELEGRAM_BOT_USERNAME || '';

  // Sync native <dialog> modal open/close (Modern Web Guidance)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (authModalOpen && !dialog.open) {
      setStatusMsg(null);
      dialog.showModal();
    } else if (!authModalOpen && dialog.open) {
      dialog.close();
    }
  }, [authModalOpen]);

  // Light-dismiss fallback for browsers without native dialog `closedby="any"`
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = '';
      closeAuthModal();
    };
    dialog.addEventListener('close', handleClose);

    let pressedOutside = false;
    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };
    const onDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) {
        dialog.close();
      }
    };

    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('pointerdown', onDown);
      dialog.addEventListener('pointerup', onUp);
    }

    return () => {
      dialog.removeEventListener('close', handleClose);
      dialog.removeEventListener('pointerdown', onDown);
      dialog.removeEventListener('pointerup', onUp);
    };
  }, [closeAuthModal]);

  // Mount Telegram Login Widget dynamically when Telegram tab is selected
  useEffect(() => {
    if (
      !authModalOpen ||
      activeTab !== 'telegram' ||
      !telegramBotUsername ||
      !telegramContainerRef.current
    ) {
      return;
    }

    window.onTelegramAuth = async (tgUser: Record<string, unknown>) => {
      setLoading(true);
      setStatusMsg(null);
      try {
        const res = await fetch('/api/auth/telegram', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(tgUser),
        });
        const data = await res.json();
        if (!res.ok) {
          setStatusMsg({
            type: 'error',
            text: data.error || 'Telegram login failed',
          });
        } else {
          await refreshAuth();
          closeAuthModal();
        }
      } catch (err) {
        setStatusMsg({
          type: 'error',
          text: err instanceof Error ? err.message : 'Telegram login error',
        });
      } finally {
        setLoading(false);
      }
    };

    const container = telegramContainerRef.current;
    container.innerHTML = '';
    const script = document.createElement('script');
    script.src = 'https://telegram.org/js/telegram-widget.js?22';
    script.async = true;
    script.setAttribute('data-telegram-login', telegramBotUsername);
    script.setAttribute('data-size', 'large');
    script.setAttribute('data-radius', '12');
    script.setAttribute('data-onauth', 'onTelegramAuth(user)');
    script.setAttribute('data-request-access', 'write');
    container.appendChild(script);
  }, [
    authModalOpen,
    activeTab,
    telegramBotUsername,
    refreshAuth,
    closeAuthModal,
  ]);

  async function handleEmailSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);

    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) throw error;
        await refreshAuth();
        closeAuthModal();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: { full_name: fullName.trim() || email.split('@')[0] },
            emailRedirectTo: `${window.location.origin}/auth/confirm`,
          },
        });
        if (error) throw error;
        if (data.session) {
          await refreshAuth();
          closeAuthModal();
        } else {
          setStatusMsg({ type: 'success', text: t.auth.signupSuccess });
        }
      }
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : lang === 'vi'
              ? 'Đăng nhập thất bại. Vui lòng kiểm tra lại thông tin.'
              : 'Authentication failed. Please check your credentials.',
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleOAuth(provider: 'google' | 'github') {
    setLoading(true);
    setStatusMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
            window.location.pathname
          )}`,
        },
      });
      if (error) throw error;
    } catch (err) {
      setLoading(false);
      setStatusMsg({
        type: 'info',
        text:
          lang === 'vi'
            ? `Cổng ${provider === 'google' ? 'Google' : 'GitHub'} OAuth cần được bật Client ID/Secret trong Supabase Dashboard > Authentication > Providers. (${err instanceof Error ? err.message : ''})`
            : `Please enable ${provider} OAuth Client ID/Secret in Supabase Dashboard > Authentication > Providers.`,
      });
    }
  }

  async function handleSendPhoneOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        phone: phone.trim(),
      });
      if (error) throw error;
      setOtpSent(true);
      setStatusMsg({
        type: 'success',
        text:
          lang === 'vi'
            ? 'Đã gửi mã SMS OTP! Vui lòng kiểm tra tin nhắn điện thoại.'
            : 'SMS OTP sent! Please check your phone messages.',
      });
    } catch (err) {
      const raw = err instanceof Error ? err.message : '';
      setStatusMsg({
        type: 'info',
        text:
          lang === 'vi'
            ? `Để gửi SMS OTP thực tế, hãy kết nối nhà cung cấp SMS (Twilio / MessageBird / Vonage) trong Supabase Dashboard > Authentication > Providers > Phone. (${raw})`
            : `To send live SMS OTPs, configure an SMS provider (Twilio / Vonage) under Supabase Dashboard > Authentication > Providers > Phone. (${raw})`,
      });
    } finally {
      setLoading(false);
    }
  }

  async function handleVerifyPhoneOtp(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setStatusMsg(null);
    try {
      const { error } = await supabase.auth.verifyOtp({
        phone: phone.trim(),
        token: otpCode.trim(),
        type: 'sms',
      });
      if (error) throw error;
      await refreshAuth();
      closeAuthModal();
    } catch (err) {
      setStatusMsg({
        type: 'error',
        text:
          err instanceof Error
            ? err.message
            : lang === 'vi'
              ? 'Mã OTP không hợp lệ.'
              : 'Invalid OTP code.',
      });
    } finally {
      setLoading(false);
    }
  }

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as React.DialogHTMLAttributes<HTMLDialogElement>)}
      aria-labelledby="auth-dialog-title"
      className="m-auto w-[min(94vw,460px)] rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] p-0 text-[var(--text-primary)] shadow-2xl open:block"
    >
      <div className="p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1
              id="auth-dialog-title"
              className="text-xl font-bold tracking-tight"
            >
              {t.auth.title}
            </h1>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">
              {t.auth.subtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={closeAuthModal}
            aria-label={t.auth.close}
            className="rounded-lg p-1.5 text-[var(--text-secondary)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* OAuth Quick Buttons: Google & GitHub */}
        <div className="mt-5 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            id="auth-google-btn"
            disabled={loading}
            onClick={() => handleOAuth('google')}
            className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2.5 text-sm font-medium transition hover:border-[var(--accent-primary)]"
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="#EA4335"
                d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.8-5.5 3.8-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.2.8 3.9 1.5l2.7-2.6C16.9 3 14.7 2 12 2 6.5 2 2 6.5 2 12s4.5 10 10 10c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-1.7H12z"
              />
            </svg>
            Google
          </button>
          <button
            type="button"
            id="auth-github-btn"
            disabled={loading}
            onClick={() => handleOAuth('github')}
            className="flex items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2.5 text-sm font-medium transition hover:border-[var(--accent-primary)]"
          >
            <svg
              className="h-4 w-4 fill-current"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.1 3.3 9.4 7.88 10.93.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.38-3.88-1.38-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.2 1.77 1.2 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.56-.29-5.25-1.28-5.25-5.7 0-1.26.45-2.3 1.19-3.1-.12-.3-.52-1.47.11-3.07 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.6.23 2.78.12 3.07.74.8 1.18 1.84 1.18 3.1 0 4.43-2.7 5.4-5.27 5.69.42.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
            </svg>
            GitHub
          </button>
        </div>

        {/* Channel Switcher: Email / Phone / Telegram */}
        <div className="mt-4 grid grid-cols-3 gap-1 rounded-xl bg-[var(--bg-muted)] p-1 text-xs font-medium">
          <button
            type="button"
            onClick={() => {
              setActiveTab('email');
              setStatusMsg(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              activeTab === 'email'
                ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Mail className="h-3.5 w-3.5" />
            {t.auth.tabEmail}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('phone');
              setStatusMsg(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              activeTab === 'phone'
                ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Phone className="h-3.5 w-3.5" />
            {t.auth.tabPhone}
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('telegram');
              setStatusMsg(null);
            }}
            className={`flex items-center justify-center gap-1.5 rounded-lg py-2 transition ${
              activeTab === 'telegram'
                ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                : 'text-[var(--text-secondary)]'
            }`}
          >
            <Send className="h-3.5 w-3.5" />
            {t.auth.tabTelegram}
          </button>
        </div>

        {statusMsg && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-xl border p-3 text-xs leading-relaxed ${
              statusMsg.type === 'success'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
                : statusMsg.type === 'info'
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                  : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-300'
            }`}
          >
            {statusMsg.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* TAB 1: EMAIL + PASSWORD */}
        {activeTab === 'email' && (
          <form onSubmit={handleEmailSubmit} className="mt-4 space-y-3.5">
            <div className="flex gap-3 border-b border-[var(--border-subtle)] pb-2 text-xs font-semibold">
              <button
                type="button"
                onClick={() => setMode('signin')}
                className={`pb-1 transition ${
                  mode === 'signin'
                    ? 'border-b-2 border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {t.auth.signInMode}
              </button>
              <button
                type="button"
                onClick={() => setMode('signup')}
                className={`pb-1 transition ${
                  mode === 'signup'
                    ? 'border-b-2 border-[var(--accent-primary)] text-[var(--accent-primary)]'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {t.auth.signUpMode}
              </button>
            </div>

            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-fullname"
                  className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                >
                  {t.auth.fullName}
                </label>
                <div className="relative">
                  <UserIcon className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
                  <input
                    id="auth-fullname"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] py-2 pr-3 pl-9 text-sm outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.auth.email}
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  id="auth-email"
                  type="email"
                  required
                  autoFocus
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] py-2 pr-3 pl-9 text-sm outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
              >
                {t.auth.password}
              </label>
              <div className="relative">
                <KeyRound className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-[var(--text-muted)]" />
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] py-2 pr-3 pl-9 text-sm outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
            </div>

            <button
              type="submit"
              id="auth-email-submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {mode === 'signin' ? t.auth.submitSignIn : t.auth.submitSignUp}
            </button>
          </form>
        )}

        {/* TAB 2: PHONE SMS OTP */}
        {activeTab === 'phone' && (
          <div className="mt-4 space-y-3.5">
            {!otpSent ? (
              <form onSubmit={handleSendPhoneOtp} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="auth-phone"
                    className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {t.auth.phoneLabel}
                  </label>
                  <input
                    id="auth-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+84988180204"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2 text-sm outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t.auth.sendOtp}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerifyPhoneOtp} className="space-y-3.5">
                <div>
                  <label
                    htmlFor="auth-otp"
                    className="mb-1 block text-xs font-medium text-[var(--text-secondary)]"
                  >
                    {t.auth.otpCode}
                  </label>
                  <input
                    id="auth-otp"
                    type="text"
                    required
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="123456"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2 text-center font-mono text-base tracking-widest outline-none focus:border-[var(--accent-primary)]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-60"
                >
                  {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                  {t.auth.verifyOtp}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpSent(false)}
                  className="w-full text-center text-xs text-[var(--text-secondary)] underline"
                >
                  {lang === 'vi'
                    ? 'Nhập lại số điện thoại khác'
                    : 'Change phone number'}
                </button>
              </form>
            )}
          </div>
        )}

        {/* TAB 3: TELEGRAM LOGIN WIDGET */}
        {activeTab === 'telegram' && (
          <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-4 text-center">
            {telegramBotUsername ? (
              <div className="space-y-3">
                <p className="text-xs text-[var(--text-secondary)]">
                  {lang === 'vi'
                    ? 'Xác thực chữ ký HMAC-SHA256 chính thức từ Telegram và đồng bộ tài khoản Supabase:'
                    : 'Verify via official Telegram HMAC-SHA256 widget & sync with Supabase:'}
                </p>
                <div
                  ref={telegramContainerRef}
                  className="flex min-h-11 items-center justify-center"
                />
              </div>
            ) : (
              <div className="space-y-2 text-left text-xs text-[var(--text-secondary)]">
                <div className="flex items-center gap-2 font-semibold text-[var(--text-primary)]">
                  <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)]" />
                  {lang === 'vi'
                    ? 'Sẵn sàng tích hợp Telegram Login Widget'
                    : 'Telegram Login Bridge Ready'}
                </div>
                <p>
                  {lang === 'vi'
                    ? 'API xác thực chữ ký Telegram (/api/auth/telegram) đã được lập trình sẵn. Để hiển thị nút đăng nhập Telegram trực tiếp:'
                    : 'The HMAC-SHA256 Telegram verification endpoint (/api/auth/telegram) is ready. To activate the button:'}
                </p>
                <ol className="list-decimal space-y-1 pl-4">
                  <li>
                    {lang === 'vi'
                      ? 'Tạo bot qua @BotFather và dùng lệnh /setdomain gắn tên miền Netlify của bạn.'
                      : 'Create a bot via @BotFather and link your domain using /setdomain.'}
                  </li>
                  <li>
                    {lang === 'vi'
                      ? 'Điền NEXT_PUBLIC_TELEGRAM_BOT_USERNAME, TELEGRAM_BOT_TOKEN và SUPABASE_SECRET_KEY vào biến môi trường.'
                      : 'Set NEXT_PUBLIC_TELEGRAM_BOT_USERNAME, TELEGRAM_BOT_TOKEN, and SUPABASE_SECRET_KEY.'}
                  </li>
                </ol>
              </div>
            )}
          </div>
        )}
      </div>
    </dialog>
  );
}
