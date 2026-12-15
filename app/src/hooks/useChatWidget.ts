import { useCallback, useEffect, useRef, useState } from 'react';
import type { ChatSoundPreset } from '../lib/chatSounds';

export type ChatCategory = 'GEO & SEO' | 'Audits' | 'Pricing' | 'General';
export type ChatView = 'welcome' | 'home' | 'chat';

export interface WidgetMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
  timestamp?: number;
}

export interface ChatSession {
  id: string;
  conversationId: string | null;
  title: string;
  category: ChatCategory;
  preview: string;
  updatedAt: number;
  messages: WidgetMessage[];
}

const API_BASE = '/api/chatbot';
const SESSIONS_KEY = 'serpely-chat/sessions';
const ACTIVE_ID_KEY = 'serpely-chat/activeSessionId';
const TEASER_KEY = 'serpely-chat/teaserDismissed';
const ONBOARDED_KEY = 'serpely-chat/onboarded';
const EMAIL_KEY = 'serpely-chat/visitorEmail';
const SOUND_KEY = 'serpely-chat/soundEnabled';
const MAX_SESSIONS = 1;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function readStorage<T>(storage: Storage, key: string, fallback: T): T {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeStorage(storage: Storage, key: string, value: unknown) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota/private-mode errors */
  }
}

function inferCategory(text: string): ChatCategory {
  const lower = text.toLowerCase();
  if (/\b(price|pricing|plan|cost|basic|pro|premium|enterprise|trial)\b/.test(lower)) return 'Pricing';
  if (/\b(audit|sitemap|crawl|broken|redirect|robots\.txt|scan)\b/.test(lower)) return 'Audits';
  if (/\b(geo|seo|citation|serp|ai search|chatgpt|perplexity|gemini|visibility|ranking)\b/.test(lower)) return 'GEO & SEO';
  return 'General';
}

interface StreamHandlers {
  onDelta: (content: string) => void;
  onDone: (content: string) => void;
  onError: (message: string) => void;
}

async function request(path: string, options: RequestInit = {}): Promise<any> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}

async function createConversation(title: string, visitorEmail?: string): Promise<string> {
  const data = await request('/conversations', {
    method: 'POST',
    body: JSON.stringify({ title, visitorEmail }),
  });
  return data._id;
}

async function streamChat(
  conversationId: string | null,
  message: string,
  visitorEmail: string | undefined,
  handlers: StreamHandlers,
  signal?: AbortSignal
): Promise<void> {
  const res = await fetch(`${API_BASE}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ conversationId, message, visitorEmail }),
    signal,
  });

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.error || 'Chat request failed');
  }

  const reader = res.body!.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let full = '';

  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let idx: number;
    while ((idx = buffer.indexOf('\n\n')) !== -1) {
      const block = buffer.slice(0, idx);
      buffer = buffer.slice(idx + 2);
      const line = block.split('\n').find((l) => l.startsWith('data: '));
      if (!line) continue;
      try {
        const data = JSON.parse(line.slice(6));
        if (data.error) {
          handlers.onError(String(data.error));
          return;
        }
        if (typeof data.content === 'string' && data.content) {
          full += data.content;
          handlers.onDelta(full);
        }
        if (data.done) {
          handlers.onDone(full);
          return;
        }
      } catch {
        /* skip malformed line */
      }
    }
  }
  handlers.onDone(full);
}

function newId(): string {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function useChatWidget() {
  const [open, setOpenState] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>(() =>
    readStorage<ChatSession[]>(localStorage, SESSIONS_KEY, [])
  );
  const [view, setView] = useState<ChatView>(() => {
    const onboarded = readStorage<boolean>(localStorage, ONBOARDED_KEY, false);
    const saved = readStorage<ChatSession[]>(localStorage, SESSIONS_KEY, []);
    return onboarded || saved.length > 0 ? 'home' : 'welcome';
  });
  const [teaserVisible, setTeaserVisible] = useState(() => !readStorage<boolean>(sessionStorage, TEASER_KEY, false));
  const [visitorEmail, setVisitorEmail] = useState<string>(() =>
    readStorage<string>(localStorage, EMAIL_KEY, '')
  );
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() =>
    readStorage<boolean>(localStorage, SOUND_KEY, true)
  );
  const [popupSound, setPopupSound] = useState<ChatSoundPreset>('chime');

  useEffect(() => {
    fetch(`${API_BASE}/public-config`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.popupSound) setPopupSound(data.popupSound as ChatSoundPreset);
      })
      .catch(() => {});
  }, []);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(() => {
    const saved = readStorage<ChatSession[]>(localStorage, SESSIONS_KEY, []);
    const activeId = readStorage<string | null>(sessionStorage, ACTIVE_ID_KEY, null);
    return activeId || saved[0]?.id || null;
  });
  const [messages, setMessages] = useState<WidgetMessage[]>(() => {
    const saved = readStorage<ChatSession[]>(localStorage, SESSIONS_KEY, []);
    const activeId = readStorage<string | null>(sessionStorage, ACTIVE_ID_KEY, null);
    return (saved.find((s) => s.id === activeId) || saved[0])?.messages || [];
  });
  const [busy, setBusy] = useState(false);

  const visitorEmailRef = useRef<string>(visitorEmail);
  const activeSessionIdRef = useRef<string | null>(activeSessionId);
  const conversationIdRef = useRef<string | null>(
    sessions.find((s) => s.id === activeSessionId)?.conversationId || null
  );
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    writeStorage(localStorage, SESSIONS_KEY, sessions.slice(0, MAX_SESSIONS));
  }, [sessions]);

  useEffect(() => {
    activeSessionIdRef.current = activeSessionId;
    writeStorage(sessionStorage, ACTIVE_ID_KEY, activeSessionId);
  }, [activeSessionId]);

  // Sync current messages into the active session in localStorage.
  useEffect(() => {
    const sid = activeSessionIdRef.current;
    if (!sid || messages.length === 0) return;

    const firstUser = messages.find((m) => m.role === 'user');
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant' && m.content && !m.error);
    const title = firstUser ? firstUser.content.slice(0, 52) : 'New conversation';
    const preview = lastAssistant
      ? lastAssistant.content.replace(/[#*_`[\]()]/g, '').slice(0, 88)
      : firstUser?.content.slice(0, 88) || '';
    const category = inferCategory(firstUser?.content || '');

    setSessions((prev) => {
      const existing = prev.find((s) => s.id === sid);
      const updated: ChatSession = {
        id: sid,
        conversationId: conversationIdRef.current,
        title,
        category,
        preview,
        updatedAt: Date.now(),
        messages: messages.slice(-40),
      };
      if (existing) {
        return [updated, ...prev.filter((s) => s.id !== sid)].slice(0, MAX_SESSIONS);
      }
      return [updated, ...prev].slice(0, MAX_SESSIONS);
    });
  }, [messages]);

  const setOpen = useCallback((next: boolean) => {
    setOpenState(next);
    if (next) {
      setTeaserVisible(false);
      writeStorage(sessionStorage, TEASER_KEY, true);
    }
  }, []);

  const dismissTeaser = useCallback(() => {
    setTeaserVisible(false);
    writeStorage(sessionStorage, TEASER_KEY, true);
  }, []);

  const completeOnboarding = useCallback(() => {
    writeStorage(localStorage, ONBOARDED_KEY, true);
    setView('home');
  }, []);

  const openSession = useCallback(
    (sessionId: string) => {
      abortRef.current?.abort();
      const target = sessions.find((s) => s.id === sessionId);
      if (!target) return;
      activeSessionIdRef.current = target.id;
      conversationIdRef.current = target.conversationId;
      setActiveSessionId(target.id);
      setMessages(target.messages);
      setBusy(false);
      setView('chat');
    },
    [sessions]
  );

  const deleteSession = useCallback(
    (sessionId: string) => {
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      if (activeSessionIdRef.current === sessionId) {
        activeSessionIdRef.current = null;
        conversationIdRef.current = null;
        setActiveSessionId(null);
        setMessages([]);
      }
    },
    []
  );

  const startNewChat = useCallback(() => {
    abortRef.current?.abort();
    const id = newId();
    activeSessionIdRef.current = id;
    conversationIdRef.current = null;
    setActiveSessionId(id);
    setMessages([]);
    setBusy(false);
    setView('chat');
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      writeStorage(localStorage, SOUND_KEY, next);
      return next;
    });
  }, []);

  const dispatchMessage = useCallback(
    async (trimmed: string, email: string) => {
      if (!trimmed || busy) return;

      if (!activeSessionIdRef.current) {
        const id = newId();
        activeSessionIdRef.current = id;
        setActiveSessionId(id);
      }

      setView('chat');

      const now = Date.now();
      const userMsg: WidgetMessage = { id: newId(), role: 'user', content: trimmed, timestamp: now };
      const assistantMsg: WidgetMessage = { id: newId(), role: 'assistant', content: '', timestamp: now };

      setMessages((prev) => [...prev, userMsg, assistantMsg]);
      setBusy(true);

      const abort = new AbortController();
      abortRef.current = abort;

      try {
        if (!conversationIdRef.current) {
          conversationIdRef.current = await createConversation(trimmed.slice(0, 60), email);
        }

        await streamChat(
          conversationIdRef.current,
          trimmed,
          email,
          {
            onDelta: (content) => {
              setMessages((prev) => prev.map((m) => (m.id === assistantMsg.id ? { ...m, content } : m)));
            },
            onDone: (content) => {
              setMessages((prev) => prev.map((m) => (m.id === assistantMsg.id ? { ...m, content } : m)));
            },
            onError: (errorMessage) => {
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantMsg.id
                    ? { ...m, content: errorMessage || 'Something went wrong. Please try again.', error: true }
                    : m
                )
              );
            },
          },
          abort.signal
        );
      } catch (err: any) {
        if (err?.name !== 'AbortError') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === assistantMsg.id
                ? { ...m, content: err?.message || 'Something went wrong. Please try again.', error: true }
                : m
            )
          );
        }
      } finally {
        setBusy(false);
        abortRef.current = null;
      }
    },
    [busy]
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || busy) return;

      if (!visitorEmailRef.current) {
        setPendingMessage(trimmed);
        setView('chat');
        return;
      }

      await dispatchMessage(trimmed, visitorEmailRef.current);
    },
    [busy, dispatchMessage]
  );

  const submitVisitorEmail = useCallback(
    async (rawEmail: string): Promise<string | null> => {
      const normalized = rawEmail.trim().toLowerCase();
      if (!EMAIL_RE.test(normalized)) {
        return 'Please enter a valid email address.';
      }
      visitorEmailRef.current = normalized;
      setVisitorEmail(normalized);
      writeStorage(localStorage, EMAIL_KEY, normalized);

      const queued = pendingMessage;
      setPendingMessage(null);
      if (queued) {
        await dispatchMessage(queued, normalized);
      }
      return null;
    },
    [pendingMessage, dispatchMessage]
  );

  const cancelPendingMessage = useCallback(() => {
    setPendingMessage(null);
  }, []);

  const stopGenerating = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const clearConversation = useCallback(() => {
    abortRef.current?.abort();
    const id = newId();
    activeSessionIdRef.current = id;
    conversationIdRef.current = null;
    setActiveSessionId(id);
    setMessages([]);
    setBusy(false);
  }, []);

  return {
    open,
    setOpen,
    view,
    setView,
    completeOnboarding,
    teaserVisible,
    dismissTeaser,
    visitorEmail,
    pendingMessage,
    submitVisitorEmail,
    cancelPendingMessage,
    soundEnabled,
    toggleSound,
    popupSound,
    sessions,
    openSession,
    deleteSession,
    startNewChat,
    messages,
    busy,
    sendMessage,
    stopGenerating,
    clearConversation,
  };
}
