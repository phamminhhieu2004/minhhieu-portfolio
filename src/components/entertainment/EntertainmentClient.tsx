'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import Image from 'next/image';
import {
  Headphones,
  Heart,
  Sparkles,
  Play,
  Pause,
  RotateCcw,
  CloudRain,
  Coffee,
  Flame,
  Waves,
  Film,
  BookOpen,
  Gamepad2,
  Camera,
  Star,
  Quote,
  Lightbulb,
  HelpCircle,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';
import { pickLang } from '@/lib/i18n/dictionaries';
import { toSpotifyEmbedUrl } from '@/components/widgets/SpotifyMiniPlayer';
import type {
  EntertainmentItem,
  HobbyItem,
  SpotifyPlaylist,
} from '@/types/database';

type AmbientKey = 'rain' | 'cafe' | 'fire' | 'waves';

interface ChannelNodes {
  source: AudioBufferSourceNode;
  gain: GainNode;
  lfo?: OscillatorNode;
}

function synthesizeAmbientBuffer(
  ctx: AudioContext,
  key: AmbientKey
): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const bufferSize = sampleRate * 4;
  const buffer = ctx.createBuffer(1, bufferSize, sampleRate);
  const data = buffer.getChannelData(0);

  let lastOut = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    if (key === 'fire') {
      lastOut = (lastOut + 0.03 * white) / 1.03;
      const crackle = Math.random() > 0.9985 ? Math.random() * 0.9 : 0;
      data[i] = lastOut * 2.2 + crackle;
    } else {
      lastOut = (lastOut + 0.04 * white) / 1.04;
      data[i] = lastOut * 2.8;
    }
  }
  return buffer;
}

export default function EntertainmentClient({
  playlists,
  hobbies,
  items,
}: {
  playlists: SpotifyPlaylist[];
  hobbies: HobbyItem[];
  items: EntertainmentItem[];
}) {
  const { lang, t } = useApp();
  const [activeTab, setActiveTab] = useState<'chill' | 'hobbies' | 'quiz'>(
    'chill'
  );

  // --- 1. SPOTIFY STATE ---
  const defaultPlaylists: SpotifyPlaylist[] =
    playlists.length > 0
      ? playlists
      : [
          {
            title_vi: 'Lofi Coding & Tập trung sâu',
            title_en: 'Lofi Coding & Deep Focus',
            embed_url:
              'https://open.spotify.com/embed/playlist/0vvXsWCC9xrXsKd4FyS8kM?utm_source=generator&theme=0',
          },
        ];
  const [spotifyUrl, setSpotifyUrl] = useState(defaultPlaylists[0].embed_url);
  const [customInput, setCustomInput] = useState('');

  // --- 2. POMODORO TIMER STATE ---
  const [pomoMode, setPomoMode] = useState<'focus' | 'short' | 'long'>('focus');
  const durations = { focus: 25 * 60, short: 5 * 60, long: 15 * 60 };
  const [secondsLeft, setSecondsLeft] = useState(durations.focus);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          try {
            const ctx = new AudioContext();
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(528, ctx.currentTime);
            g.gain.setValueAtTime(0.15, ctx.currentTime);
            g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1.2);
            osc.connect(g).connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 1.2);
          } catch {
            // ignore
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [running]);

  const switchPomoMode = (next: 'focus' | 'short' | 'long') => {
    setRunning(false);
    setPomoMode(next);
    setSecondsLeft(durations[next]);
  };

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  // --- 3. WEB AUDIO AMBIENT SOUND MIXER ---
  const audioCtxRef = useRef<AudioContext | null>(null);
  const channelsRef = useRef<Partial<Record<AmbientKey, ChannelNodes>>>({});
  const [volumes, setVolumes] = useState<Record<AmbientKey, number>>({
    rain: 0,
    cafe: 0,
    fire: 0,
    waves: 0,
  });

  useEffect(() => {
    const channels = channelsRef;
    const audioCtx = audioCtxRef;
    return () => {
      Object.values(channels.current).forEach((ch) => {
        try {
          ch?.source.stop();
          ch?.lfo?.stop();
        } catch {
          // ignore
        }
      });
      audioCtx.current?.close().catch(() => {});
    };
  }, []);

  function ensureChannel(key: AmbientKey, targetVolume: number) {
    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioContext();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      ctx.resume();
    }

    const existing = channelsRef.current[key];
    if (existing) {
      existing.gain.gain.setTargetAtTime(
        targetVolume * 0.35,
        ctx.currentTime,
        0.08
      );
      return;
    }
    if (targetVolume <= 0) return;

    const buffer = synthesizeAmbientBuffer(ctx, key);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    if (key === 'rain') {
      filter.type = 'bandpass';
      filter.frequency.value = 1100;
      filter.Q.value = 0.6;
    } else if (key === 'cafe') {
      filter.type = 'lowpass';
      filter.frequency.value = 480;
    } else if (key === 'fire') {
      filter.type = 'lowpass';
      filter.frequency.value = 950;
    } else {
      filter.type = 'lowpass';
      filter.frequency.value = 620;
    }

    const gain = ctx.createGain();
    gain.gain.value = targetVolume * 0.35;

    let lfo: OscillatorNode | undefined;
    if (key === 'waves') {
      lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain).connect(filter.frequency);
      lfo.start();
    }

    source.connect(filter).connect(gain).connect(ctx.destination);
    source.start();
    channelsRef.current[key] = { source, gain, lfo };
  }

  const handleVolumeChange = (key: AmbientKey, val: number) => {
    setVolumes((prev) => ({ ...prev, [key]: val }));
    ensureChannel(key, val);
  };

  // --- 4. HOBBIES FILTER ---
  const [hobbyCat, setHobbyCat] = useState<'movie' | 'book' | 'game' | 'photo'>(
    'movie'
  );
  const filteredHobbies = useMemo(
    () => hobbies.filter((h) => h.category === hobbyCat),
    [hobbies, hobbyCat]
  );

  // --- 5. QUOTES, FACTS & QUIZ ---
  const quotes = useMemo(
    () => items.filter((i) => i.kind === 'quote'),
    [items]
  );
  const facts = useMemo(() => items.filter((i) => i.kind === 'fact'), [items]);
  const quizzes = useMemo(
    () => items.filter((i) => i.kind === 'quiz'),
    [items]
  );

  const [quoteIdx, setQuoteIdx] = useState(0);
  const [factIdx, setFactIdx] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  const activeQuote = quotes[quoteIdx % Math.max(1, quotes.length)];
  const activeFact = facts[factIdx % Math.max(1, facts.length)];
  const activeQuiz = quizzes[quizIdx % Math.max(1, quizzes.length)];
  const quizOptions = useMemo(() => {
    if (!activeQuiz) return [];
    const primary =
      lang === 'vi' ? activeQuiz.options_vi : activeQuiz.options_en;
    const fallback =
      lang === 'vi' ? activeQuiz.options_en : activeQuiz.options_vi;
    return Array.isArray(primary) && primary.length > 0 ? primary : fallback || [];
  }, [activeQuiz, lang]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
          {t.entertainment.title}
        </h1>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {t.entertainment.subtitle}
        </p>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="mb-8 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveTab('chill')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === 'chill'
              ? 'bg-[var(--accent-primary)] text-white shadow-sm'
              : 'bento-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Headphones className="h-4 w-4" />
          {t.entertainment.chillTab}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('hobbies')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === 'hobbies'
              ? 'bg-[var(--accent-primary)] text-white shadow-sm'
              : 'bento-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Heart className="h-4 w-4" />
          {t.entertainment.hobbiesTab}
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('quiz')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
            activeTab === 'quiz'
              ? 'bg-[var(--accent-primary)] text-white shadow-sm'
              : 'bento-card text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          {t.entertainment.quizTab}
        </button>
      </div>

      {/* TAB 1: CHILL LOFI WORKSPACE (SPOTIFY + POMODORO + AMBIENT MIXER) */}
      {activeTab === 'chill' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Spotify Full Player + Playlist Switcher */}
          <div className="bento-card flex flex-col justify-between p-6 lg:col-span-7">
            <div>
              <h2 className="text-lg font-bold">{t.widgets.spotifyTitle}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {defaultPlaylists.map((pl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSpotifyUrl(pl.embed_url)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                      spotifyUrl === pl.embed_url
                        ? 'bg-[var(--accent-soft)] font-semibold text-[var(--accent-primary)]'
                        : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {lang === 'vi'
                      ? pl.title_vi || pl.title_en
                      : pl.title_en || pl.title_vi}
                  </button>
                ))}
              </div>

              <div className="mt-4">
                <iframe
                  title="Spotify Chill Lounge"
                  src={toSpotifyEmbedUrl(spotifyUrl)}
                  width="100%"
                  height="352"
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="rounded-2xl border-0"
                />
              </div>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (customInput.trim()) {
                  setSpotifyUrl(toSpotifyEmbedUrl(customInput));
                  setCustomInput('');
                }
              }}
              className="mt-4 flex gap-2"
            >
              <input
                type="url"
                value={customInput}
                onChange={(e) => setCustomInput(e.target.value)}
                placeholder={t.entertainment.customSpotify}
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3.5 py-2 text-xs outline-none focus:border-[var(--accent-primary)]"
              />
              <button
                type="submit"
                className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
              >
                {t.entertainment.applySpotify}
              </button>
            </form>
          </div>

          {/* Right: Pomodoro Timer & Web Audio Ambient Sound Mixer */}
          <div className="flex flex-col gap-6 lg:col-span-5">
            {/* Pomodoro Card */}
            <div className="bento-card p-6 text-center">
              <div className="inline-flex rounded-xl bg-[var(--bg-muted)] p-1 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => switchPomoMode('focus')}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    pomoMode === 'focus'
                      ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {t.entertainment.focusMode} (25m)
                </button>
                <button
                  type="button"
                  onClick={() => switchPomoMode('short')}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    pomoMode === 'short'
                      ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {t.entertainment.shortBreak} (5m)
                </button>
                <button
                  type="button"
                  onClick={() => switchPomoMode('long')}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    pomoMode === 'long'
                      ? 'bg-[var(--bg-surface-elevated)] text-[var(--accent-primary)] shadow-sm'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {t.entertainment.longBreak} (15m)
                </button>
              </div>

              <div
                id="pomodoro-timer-display"
                className="my-5 font-mono text-5xl font-extrabold tracking-tight text-[var(--text-primary)]"
              >
                {mins}:{secs}
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  type="button"
                  id="pomodoro-start-btn"
                  onClick={() => setRunning((r) => !r)}
                  className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-[var(--accent-hover)]"
                >
                  {running ? (
                    <>
                      <Pause className="h-4 w-4" />
                      {lang === 'vi' ? 'Tạm dừng' : 'Pause'}
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      {lang === 'vi' ? 'Bắt đầu' : 'Start'}
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setRunning(false);
                    setSecondsLeft(durations[pomoMode]);
                  }}
                  aria-label="Reset Pomodoro"
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-2.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Ambient Sound Mixer */}
            <div className="bento-card p-6">
              <h3 className="text-sm font-bold">
                {t.entertainment.ambientMixer}
              </h3>
              <div className="mt-4 space-y-3.5">
                {(
                  [
                    {
                      key: 'rain' as AmbientKey,
                      label: t.entertainment.rain,
                      icon: CloudRain,
                    },
                    {
                      key: 'cafe' as AmbientKey,
                      label: t.entertainment.cafe,
                      icon: Coffee,
                    },
                    {
                      key: 'fire' as AmbientKey,
                      label: t.entertainment.fire,
                      icon: Flame,
                    },
                    {
                      key: 'waves' as AmbientKey,
                      label: t.entertainment.waves,
                      icon: Waves,
                    },
                  ] as const
                ).map(({ key, label, icon: Icon }) => (
                  <div key={key} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-2 font-medium">
                        <Icon className="h-4 w-4 text-[var(--accent-primary)]" />
                        {label}
                      </span>
                      <span className="font-mono text-[11px] text-[var(--text-secondary)]">
                        {Math.round(volumes[key] * 100)}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      aria-label={label}
                      value={volumes[key]}
                      onChange={(e) =>
                        handleVolumeChange(key, Number(e.target.value))
                      }
                      className="h-1.5 w-full cursor-pointer"
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PERSONAL HOBBIES GALLERY */}
      {activeTab === 'hobbies' && (
        <div>
          <div className="mb-6 flex flex-wrap gap-2">
            {(
              [
                { id: 'movie', label: t.entertainment.movies, icon: Film },
                { id: 'book', label: t.entertainment.books, icon: BookOpen },
                { id: 'game', label: t.entertainment.games, icon: Gamepad2 },
                { id: 'photo', label: t.entertainment.photos, icon: Camera },
              ] as const
            ).map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHobbyCat(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                    hobbyCat === tab.id
                      ? 'bg-[var(--accent-soft)] text-[var(--accent-primary)]'
                      : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredHobbies.map((item) => (
              <div
                key={item.id}
                className="bento-card overflow-hidden"
              >
                {item.image_url && (
                  <div className="relative aspect-video w-full bg-[var(--bg-muted)]">
                    <Image
                      src={item.image_url}
                      alt={pickLang(item, 'title', lang)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="p-5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-[var(--accent-primary)]">
                      {item.creator}
                    </span>
                    {item.rating && (
                      <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/10 px-2 py-0.5 font-mono text-xs font-semibold text-amber-500">
                        <Star className="h-3 w-3 fill-amber-500" />
                        {item.rating}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-base font-bold">
                    {pickLang(item, 'title', lang)}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {pickLang(item, 'review', lang)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: INSPIRATIONAL QUOTES, FUN FACTS & INTERACTIVE QUIZ */}
      {activeTab === 'quiz' && (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Quotes & Fun Facts Column */}
          <div className="space-y-6 lg:col-span-5">
            {activeQuote && (
              <div className="bento-card p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent-soft)] px-2.5 py-1 text-xs font-semibold text-[var(--accent-primary)]">
                    <Quote className="h-3.5 w-3.5" />
                    {pickLang(activeQuote, 'tag', lang)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuoteIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t.entertainment.nextQuote}
                  </button>
                </div>
                <blockquote className="mt-4 text-base font-medium leading-relaxed italic">
                  “{pickLang(activeQuote, 'text', lang)}”
                </blockquote>
                {activeQuote.author && (
                  <p className="mt-3 text-xs font-semibold text-[var(--text-secondary)]">
                    — {activeQuote.author}
                  </p>
                )}
              </div>
            )}

            {activeFact && (
              <div className="bento-card p-6">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-amber-500/15 px-2.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                    <Lightbulb className="h-3.5 w-3.5" />
                    {pickLang(activeFact, 'tag', lang)}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFactIdx((i) => i + 1)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    {t.entertainment.nextFact}
                  </button>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-[var(--text-primary)]">
                  {pickLang(activeFact, 'text', lang)}
                </p>
              </div>
            )}
          </div>

          {/* Interactive Quiz Column */}
          {activeQuiz && (
            <div className="bento-card flex flex-col justify-between p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold">
                    <HelpCircle className="h-4 w-4 text-[var(--accent-primary)]" />
                    {t.entertainment.quizTitle}
                  </span>
                  <span className="rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 font-mono text-xs font-semibold">
                    Score: {score}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-bold leading-snug">
                  {pickLang(activeQuiz, 'text', lang)}
                </h3>

                <div className="mt-5 space-y-2.5">
                  {quizOptions.map((opt, idx) => {
                    const answered = selectedAnswer !== null;
                    const isCorrect = idx === activeQuiz.correct_index;
                    const isChosen = idx === selectedAnswer;

                    let style =
                      'border-[var(--border-subtle)] bg-[var(--bg-muted)] hover:border-[var(--accent-primary)]';
                    if (answered) {
                      if (isCorrect) {
                        style =
                          'border-emerald-500/50 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300';
                      } else if (isChosen) {
                        style =
                          'border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-300';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={answered}
                        onClick={() => {
                          setSelectedAnswer(idx);
                          if (idx === activeQuiz.correct_index) {
                            setScore((s) => s + 1);
                          }
                        }}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${style}`}
                      >
                        <span>{opt}</span>
                        {answered && isCorrect && (
                          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                        )}
                        {answered && isChosen && !isCorrect && (
                          <XCircle className="h-4 w-4 shrink-0 text-rose-500" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedAnswer !== null && (
                  <div className="mt-4 rounded-xl bg-[var(--bg-muted)] p-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                    <strong className="text-[var(--text-primary)]">
                      {lang === 'vi' ? 'Giải thích: ' : 'Explanation: '}
                    </strong>
                    {pickLang(activeQuiz, 'explanation', lang)}
                  </div>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedAnswer(null);
                    setQuizIdx((i) => i + 1);
                  }}
                  className="rounded-xl bg-[var(--accent-primary)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--accent-hover)]"
                >
                  {t.entertainment.nextQuiz}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
