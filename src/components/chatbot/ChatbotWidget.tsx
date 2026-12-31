'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  MessageCircle,
  X,
  Send,
  Bot,
  ArrowUpRight,
  Loader2,
} from 'lucide-react';
import { useApp } from '@/contexts/AppContext';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  actions?: { label: string; href: string }[];
}

export default function ChatbotWidget() {
  const { lang, t } = useApp();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [interactionId, setInteractionId] = useState<string | undefined>(
    undefined
  );
  const scrollRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const msgSeqRef = useRef(0);

  const welcomeMessage: ChatMessage = {
    id: 'welcome',
    role: 'assistant',
    content:
      lang === 'vi'
        ? 'Xin chào! Mình là trợ lý AI của **Phạm Minh Hiếu**. Bạn muốn tìm hiểu về kỹ năng, dự án, tải CV hay liên hệ với Hiếu?'
        : 'Hi there! I am **Minh Hieu Pham**’s AI assistant. Ask me anything about his skills, projects, CV, or how to get in touch!',
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  async function sendQuery(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    msgSeqRef.current += 1;
    const seq = msgSeqRef.current;
    const userMsg: ChatMessage = {
      id: `u-${seq}`,
      role: 'user',
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          lang,
          previousInteractionId: interactionId,
        }),
      });
      const data = await res.json();
      if (data?.interactionId) {
        setInteractionId(data.interactionId);
      }
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${seq}`,
          role: 'assistant',
          content:
            data?.reply ||
            data?.error ||
            (lang === 'vi'
              ? 'Xin lỗi, mình chưa thể phản hồi lúc này.'
              : 'Sorry, I could not respond right now.'),
          actions: data?.actions,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${seq}`,
          role: 'assistant',
          content:
            lang === 'vi'
              ? 'Kết nối mạng bị gián đoạn. Vui lòng thử lại.'
              : 'Network connection interrupted. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  const allMessages = [welcomeMessage, ...messages];

  return (
    <div className="fixed right-5 bottom-5 z-50 print:hidden">
      {open ? (
        <div className="flex h-[min(80vh,540px)] w-[min(92vw,390px)] flex-col overflow-hidden rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface-elevated)] shadow-2xl">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--accent-primary)] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/15">
                <Bot className="h-4 w-4" />
              </span>
              <div>
                <div className="text-sm font-bold">{t.chatbot.title}</div>
                <div className="text-[11px] opacity-90">{t.chatbot.online}</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close chatbot"
              className="rounded-lg p-1.5 transition hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 space-y-3 overflow-y-auto p-4 text-xs"
          >
            {allMessages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === 'user'
                      ? 'bg-[var(--accent-primary)] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {m.content}
                  </ReactMarkdown>
                </div>

                {m.actions && m.actions.length > 0 && (
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {m.actions.map((act, idx) => (
                      <Link
                        key={idx}
                        href={act.href}
                        onClick={() => setOpen(false)}
                        className="inline-flex items-center gap-1 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)] hover:text-white"
                      >
                        {act.label}
                        <ArrowUpRight className="h-3 w-3" />
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {loading && (
              <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[var(--accent-primary)]" />
                <span>
                  {lang === 'vi' ? 'Đang suy nghĩ...' : 'Thinking...'}
                </span>
              </div>
            )}
          </div>

          {/* Quick Suggestion Chips */}
          {allMessages.length <= 2 && (
            <div className="flex gap-1.5 overflow-x-auto border-t border-[var(--border-subtle)] px-3 py-2">
              {t.chatbot.suggestions.map((sug, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => sendQuery(sug)}
                  className="shrink-0 rounded-lg bg-[var(--bg-muted)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition hover:text-[var(--accent-primary)]"
                >
                  {sug}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendQuery(input);
            }}
            className="flex items-center gap-2 border-t border-[var(--border-subtle)] p-3"
          >
            <input
              type="text"
              id="chatbot-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t.chatbot.placeholder}
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-3 py-2 text-xs outline-none focus:border-[var(--accent-primary)]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={t.chatbot.send}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-primary)] text-white transition hover:bg-[var(--accent-hover)] disabled:opacity-50"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          id="chatbot-toggle-btn"
          onClick={() => setOpen(true)}
          aria-label={t.chatbot.title}
          className="flex h-13 w-13 items-center justify-center rounded-2xl bg-[var(--accent-primary)] text-white shadow-lg transition hover:scale-105 hover:bg-[var(--accent-hover)]"
        >
          <MessageCircle className="h-6 w-6" />
        </button>
      )}
    </div>
  );
}
