import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Send,
  Square,
  Trash2,
  Minus,
  Search,
  Map as MapIcon,
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  Home as HomeIcon,
  MessageSquare,
  Sparkles,
  Tag,
  Mic,
  Copy,
  Check,
  Headphones,
  Volume2,
  VolumeX,
  Mail,
} from 'lucide-react';
import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import {
  useChatWidget,
  type ChatCategory,
  type ChatSession,
  type WidgetMessage,
} from '../hooks/useChatWidget';
import { playChatSound } from '../lib/chatSounds';

type VisorExpression = 'default' | 'thinking' | 'typing' | 'excited' | 'helpful';

const COLORS = {
  brand: '#00C27A',
  brandHover: '#00E08F',
  onBrand: 'var(--accent-on-brand, #0A0A0A)',
  accentText: 'var(--accent-text)',
};

function formatTime(ts?: number): string {
  const d = ts ? new Date(ts) : new Date();
  return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function prepareSpeechText(md: string): string {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/https?:\/\/\S+/gi, '')
    .replace(/\/audit\b/gi, 'our free site audit')
    .replace(/\/sitemap-checker\b/gi, 'our sitemap checker')
    .replace(/\/pricing\b/gi, 'our pricing page')
    .replace(/\/contact\b/gi, 'our contact page')
    .replace(/&/g, ' and ')
    .replace(/[`*_>#~]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function splitSpeechSentences(text: string): string[] {
  const parts = text.match(/[^.!?]+[.!?]*/g) || [text];
  return parts.map((p) => p.trim()).filter(Boolean);
}

function pickNaturalFemaleVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const enVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('en'));
  if (enVoices.length === 0) return null;

  const preferredFemale = [
    'aria',
    'jenny',
    'michelle',
    'ava',
    'emma',
    'sonia',
    'libby',
    'natasha',
    'clara',
    'samantha',
    'allison',
    'karen',
    'victoria',
    'google us english',
    'google uk english female',
    'zira',
    'hazel',
    'susan',
    'female',
  ];
  const maleNames = ['david', 'mark', 'guy', 'christopher', 'eric', 'steffan', 'roger', 'daniel', 'george', 'ryan', 'male'];

  let best: SpeechSynthesisVoice | null = null;
  let bestScore = -999;

  for (const v of enVoices) {
    const name = v.name.toLowerCase();
    let score = 0;
    if (name.includes('natural') || name.includes('neural')) score += 60;
    if (name.includes('online')) score += 30;
    if (name.includes('google')) score += 25;
    if (v.lang.toLowerCase() === 'en-us') score += 10;
    if (preferredFemale.some((f) => name.includes(f))) score += 50;
    if (maleNames.some((m) => name.includes(m)) && !name.includes('female')) score -= 120;
    if (score > bestScore) {
      bestScore = score;
      best = v;
    }
  }
  return best;
}

/**
 * Serpely Infinity-Link Visor mascot head supporting 5 live expressions:
 * default (blinking), thinking, typing, excited, and helpful.
 */
function InfinityVisorSvg({
  size = 44,
  expression = 'default',
}: {
  size?: number;
  expression?: VisorExpression;
}) {
  const height = Math.round(size * 0.64);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 40"
      fill="none"
      aria-hidden="true"
      style={{ overflow: 'visible' }}
    >
      <style>{`
        .serpely-visor-eye {
          transform-box: fill-box;
          transform-origin: center;
          animation: serpely-eye-blink 4.2s ease-in-out infinite;
        }
        .serpely-typing-dot {
          animation: serpely-visor-dot 1.2s ease-in-out infinite;
        }
        .serpely-typing-dot-2 { animation-delay: 0.18s; }
        .serpely-typing-dot-3 { animation-delay: 0.36s; }
        @keyframes serpely-eye-blink {
          0%, 43%, 47%, 51%, 100% {
            transform: scaleY(1);
            opacity: 1;
          }
          45%, 49% {
            transform: scaleY(0.08);
            opacity: 0.75;
          }
        }
        @keyframes serpely-visor-dot {
          0%, 80%, 100% { opacity: 0.35; transform: translateY(0); }
          40% { opacity: 1; transform: translateY(-1.5px); }
        }
        @media (prefers-reduced-motion: reduce) {
          .serpely-visor-eye, .serpely-typing-dot {
            animation: none !important;
          }
        }
      `}</style>

      {expression === 'excited' && (
        <g stroke="#00E08F" strokeWidth="2.2" strokeLinecap="round">
          <line x1="50" y1="3" x2="54" y2="-2" />
          <line x1="56" y1="7" x2="62" y2="5" />
          <line x1="45" y1="1" x2="46" y2="-4" />
        </g>
      )}

      {expression === 'helpful' && (
        <path
          d="M55 4.5C55 2.8 57.2 2 58.2 3.3C59.2 2 61.4 2.8 61.4 4.5C61.4 6.6 58.2 8.6 58.2 8.6C58.2 8.6 55 6.6 55 4.5Z"
          fill="#00E08F"
        />
      )}

      <rect x="2" y="4" width="32" height="32" rx="16" fill="#00C27A" />
      <rect x="30" y="4" width="32" height="32" rx="16" fill="#00C27A" />
      <rect x="18" y="10" width="28" height="20" fill="#00C27A" />

      <rect x="7" y="9" width="22" height="22" rx="11" fill="#062219" />
      <rect x="35" y="9" width="22" height="22" rx="11" fill="#062219" />
      <rect x="20" y="13" width="24" height="14" rx="4" fill="#062219" />

      {expression === 'default' && (
        <>
          <path
            className="serpely-visor-eye"
            d="M14.5 19.5C15.5 16 19.5 16 20.5 19.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            className="serpely-visor-eye"
            d="M43.5 19.5C44.5 16 48.5 16 49.5 19.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M28.5 23C30.2 25.2 33.8 25.2 35.5 23"
            stroke="#00FF9D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}

      {expression === 'helpful' && (
        <>
          <path
            d="M14.5 19.5C15.5 16 19.5 16 20.5 19.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M43 18.5C45 20.5 48 20.5 50 18.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M28.5 23C30.2 25.2 33.8 25.2 35.5 23"
            stroke="#00FF9D"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}

      {expression === 'thinking' && (
        <>
          <circle cx="18" cy="18.5" r="3.4" fill="#FFFFFF" />
          <circle cx="19" cy="17.2" r="1.4" fill="#062219" />
          <circle cx="46" cy="18.5" r="3.4" fill="#FFFFFF" />
          <circle cx="47" cy="17.2" r="1.4" fill="#062219" />
          <line x1="29.5" y1="24" x2="34.5" y2="23.2" stroke="#00FF9D" strokeWidth="2.1" strokeLinecap="round" />
        </>
      )}

      {expression === 'typing' && (
        <>
          <circle className="serpely-typing-dot" cx="24" cy="20" r="2.2" fill="#FFFFFF" />
          <circle className="serpely-typing-dot serpely-typing-dot-2" cx="32" cy="20" r="2.2" fill="#00FF9D" />
          <circle className="serpely-typing-dot serpely-typing-dot-3" cx="40" cy="20" r="2.2" fill="#FFFFFF" />
        </>
      )}

      {expression === 'excited' && (
        <>
          <path
            d="M15 16.5L20 19.5L15 22.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M49 16.5L44 19.5L49 22.5"
            stroke="#FFFFFF"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M28 23.2C30 26 34 26 36 23.2"
            stroke="#00FF9D"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
        </>
      )}
    </svg>
  );
}

function SerpelyLinkIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="8" cy="12" r="4.5" stroke="#00C27A" strokeWidth="2.3" />
      <circle cx="16" cy="12" r="4.5" stroke="#00C27A" strokeWidth="2.3" />
      <line x1="9.5" y1="12" x2="14.5" y2="12" stroke="#00C27A" strokeWidth="2.3" strokeLinecap="round" />
    </svg>
  );
}

function BotAvatar({ size = 30, expression = 'default' }: { size?: number; expression?: VisorExpression }) {
  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: '50%',
        background: '#06291e',
        border: '1.5px solid rgba(0, 224, 143, 0.35)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        boxShadow: '0 2px 8px rgba(0, 194, 122, 0.18)',
      }}
    >
      <InfinityVisorSvg size={Math.round(size * 0.88)} expression={expression} />
    </div>
  );
}

export function ChatWidget() {
  const navigate = useNavigate();
  const {
    open,
    setOpen,
    view,
    setView,
    completeOnboarding,
    teaserVisible,
    dismissTeaser,
    pendingMessage,
    submitVisitorEmail,
    cancelPendingMessage,
    soundEnabled,
    toggleSound,
    popupSound,
    sessions,
    openSession,
    deleteSession,
    messages,
    busy,
    sendMessage,
    stopGenerating,
  } = useChatWidget();

  const [draft, setDraft] = useState('');
  const [launcherHover, setLauncherHover] = useState(false);
  const [excited, setExcited] = useState(false);
  const [historyFilter, setHistoryFilter] = useState<'All' | ChatCategory>('All');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [listening, setListening] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [rendered, setRendered] = useState(open);
  const [closing, setClosing] = useState(false);
  const prevBusyRef = useRef(false);
  const autoSpeakNextRef = useRef(false);
  const recognitionRef = useRef<any>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const welcomeTime = useMemo(() => formatTime(), []);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      voicesRef.current = window.speechSynthesis.getVoices();
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const SpeechRec =
    typeof window !== 'undefined'
      ? (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).SpeechRecognition ||
        (window as unknown as { SpeechRecognition?: any; webkitSpeechRecognition?: any }).webkitSpeechRecognition
      : null;

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setIsSpeaking(false);
  };

  const speakReply = (rawContent: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const clean = prepareSpeechText(rawContent);
    if (!clean) return;

    const available = voicesRef.current.length ? voicesRef.current : window.speechSynthesis.getVoices();
    const femaleVoice = pickNaturalFemaleVoice(available);
    const sentences = splitSpeechSentences(clean);
    if (sentences.length === 0) return;

    setIsSpeaking(true);
    sentences.forEach((sentence, idx) => {
      const utterance = new SpeechSynthesisUtterance(sentence);
      if (femaleVoice) {
        utterance.voice = femaleVoice;
        utterance.lang = femaleVoice.lang;
      } else {
        utterance.lang = 'en-US';
      }
      // Natural warm female conversational cadence
      utterance.pitch = 1.06;
      utterance.rate = 0.98;
      if (idx === sentences.length - 1) {
        utterance.onend = () => setIsSpeaking(false);
      }
      utterance.onerror = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    });
  };

  const stopListening = () => {
    try {
      recognitionRef.current?.stop();
    } catch {
      /* ignore */
    }
    setListening(false);
  };

  const toggleVoiceInput = (fromHome = false) => {
    if (!SpeechRec || busy) return;
    if (listening) {
      stopListening();
      return;
    }
    stopSpeech();

    const recognition = new SpeechRec();
    recognition.lang = 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;
    recognitionRef.current = recognition;

    let finalTranscript = '';

    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const piece = event.results[i][0]?.transcript || '';
        if (event.results[i].isFinal) {
          finalTranscript += piece;
        } else {
          interim += piece;
        }
      }
      setDraft((finalTranscript + interim).trimStart());
    };

    recognition.onerror = () => {
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      const spoken = finalTranscript.trim();
      if (spoken) {
        autoSpeakNextRef.current = true;
        if (fromHome) setView('chat');
        sendMessage(spoken);
        setDraft('');
      }
    };

    try {
      setDraft('');
      setListening(true);
      recognition.start();
    } catch {
      setListening(false);
    }
  };

  useEffect(() => {
    if (open) {
      setRendered(true);
      setClosing(false);
      return;
    }
    if (!rendered) return;
    setClosing(true);
    const t = setTimeout(() => {
      setRendered(false);
      setClosing(false);
    }, 240);
    return () => clearTimeout(t);
  }, [open, rendered]);

  useEffect(() => {
    if (!open) {
      stopSpeech();
      stopListening();
    }
  }, [open]);

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      try {
        recognitionRef.current?.abort();
      } catch {
        /* ignore */
      }
    };
  }, []);

  useEffect(() => {
    if (prevBusyRef.current && !busy && messages.length > 0) {
      const latest = messages[messages.length - 1];
      if (latest?.role === 'assistant' && latest.content && !latest.error) {
        if (soundEnabled) playChatSound(popupSound);
        if (autoSpeakNextRef.current) {
          autoSpeakNextRef.current = false;
          speakReply(latest.content);
        }
      } else {
        autoSpeakNextRef.current = false;
      }
      setExcited(true);
      const t = setTimeout(() => setExcited(false), 2200);
      prevBusyRef.current = busy;
      return () => clearTimeout(t);
    }
    prevBusyRef.current = busy;
  }, [busy, messages, soundEnabled, popupSound]);

  useEffect(() => {
    if (!open) return;
    if (view === 'chat') {
      setTimeout(() => inputRef.current?.focus(), 60);
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, view, setOpen]);

  useEffect(() => {
    if (!scrollRef.current || view !== 'chat') return;
    scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, open, view]);

  const lastMsg = messages[messages.length - 1];
  const headerExpression: VisorExpression = busy
    ? lastMsg?.role === 'assistant' && lastMsg.content
      ? 'typing'
      : 'thinking'
    : excited
      ? 'excited'
      : 'default';

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const text = draft.trim();
    if (!text) return;
    sendMessage(text);
    setDraft('');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  }

  function navigateTo(path: string) {
    stopSpeech();
    setOpen(false);
    navigate(path);
  }

  const filteredSessions =
    historyFilter === 'All' ? sessions : sessions.filter((s) => s.category === historyFilter);

  return (
    <>
      <style>{`
        .serpely-chat-dialog {
          position: fixed;
          bottom: 94px;
          right: 24px;
          z-index: 10000;
          width: 392px;
          max-width: calc(100vw - 24px);
          height: min(590px, calc(100dvh - 116px));
          transform-origin: bottom right;
          animation: serpely-genie-in 0.38s cubic-bezier(0.22, 1.15, 0.36, 1) forwards;
        }
        .serpely-chat-dialog.is-closing {
          animation: serpely-genie-out 0.24s cubic-bezier(0.4, 0, 0.2, 1) forwards;
          pointer-events: none;
        }
        @keyframes serpely-genie-in {
          0% {
            opacity: 0;
            transform: translate(24px, 36px) scale(0.08) skewX(-6deg);
            filter: blur(6px);
          }
          55% {
            opacity: 1;
            transform: translate(-2px, -4px) scale(1.02) skewX(1deg);
            filter: blur(0px);
          }
          100% {
            opacity: 1;
            transform: translate(0, 0) scale(1) skewX(0deg);
            filter: blur(0px);
          }
        }
        @keyframes serpely-genie-out {
          0% {
            opacity: 1;
            transform: translate(0, 0) scale(1) skewX(0deg);
            filter: blur(0px);
          }
          100% {
            opacity: 0;
            transform: translate(24px, 38px) scale(0.06) skewX(-6deg);
            filter: blur(5px);
          }
        }
        .serpely-chat-launcher-wrap {
          position: fixed;
          bottom: 24px;
          right: 24px;
          z-index: 10000;
          animation: serpely-launcher-enter 0.42s cubic-bezier(0.22, 1.15, 0.36, 1) both;
        }
        @keyframes serpely-launcher-enter {
          0% {
            opacity: 0;
            transform: translateY(16px) scale(0.55);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .serpely-chat-launcher-btn {
          width: 60px;
          height: 60px;
          transition: transform 0.28s cubic-bezier(0.22, 1.15, 0.36, 1), box-shadow 0.25s ease, border-color 0.2s ease, background 0.2s ease;
        }
        .serpely-chat-launcher-btn:hover {
          transform: translateY(-2px) scale(1.07);
        }
        .serpely-chat-teaser {
          position: fixed;
          bottom: 30px;
          right: 94px;
          z-index: 9999;
          animation: serpely-launcher-enter 0.42s 0.08s cubic-bezier(0.22, 1.15, 0.36, 1) both;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .serpely-chat-teaser:hover {
          transform: translateY(-2px);
        }
        @media (max-width: 639px) {
          .serpely-chat-dialog {
            left: 10px;
            right: 10px;
            bottom: 76px;
            width: auto;
            max-width: none;
            height: calc(100dvh - 90px);
            border-radius: 18px !important;
          }
          .serpely-chat-launcher-wrap {
            bottom: 14px;
            right: 14px;
          }
          .serpely-chat-launcher-btn {
            width: 54px;
            height: 54px;
          }
          .serpely-chat-teaser {
            bottom: 18px;
            right: 78px;
            max-width: calc(100vw - 96px) !important;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .serpely-chat-dialog,
          .serpely-chat-dialog.is-closing {
            animation: none !important;
            filter: none !important;
          }
          .serpely-chat-launcher-btn,
          .serpely-chat-teaser {
            transition: none !important;
            transform: none !important;
          }
        }
      `}</style>

      {/* ── Collapsed Teaser Speech Bubble ── */}
      {!open && teaserVisible && (
        <div
          className="serpely-chat-teaser"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            background: 'var(--card-bg)',
            color: 'var(--text)',
            border: '1px solid hsl(var(--border))',
            borderRadius: 16,
            padding: '10px 13px',
            boxShadow: '0 10px 30px rgba(0, 0, 0, 0.12), 0 2px 8px rgba(0, 194, 122, 0.14)',
            fontFamily: "'Satoshi', system-ui, sans-serif",
            maxWidth: 220,
          }}
        >
          <button
            type="button"
            onClick={() => setOpen(true)}
            style={{
              background: 'none',
              border: 'none',
              padding: 0,
              margin: 0,
              textAlign: 'left',
              cursor: 'pointer',
              color: 'var(--text)',
              fontSize: 12.5,
              fontWeight: 600,
              lineHeight: 1.35,
            }}
          >
            <span
              style={{
                display: 'inline-block',
                background: COLORS.brand,
                color: COLORS.onBrand,
                fontSize: 10.5,
                fontWeight: 700,
                padding: '1px 7px',
                borderRadius: 99,
                marginBottom: 4,
              }}
            >
              Hi!
            </span>
            <br />
            Got a question? <span style={{ color: 'var(--text-soft)', fontWeight: 500 }}>I&apos;ve got you.</span>
          </button>
          <button
            type="button"
            onClick={dismissTeaser}
            aria-label="Dismiss chat prompt"
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-soft)',
              cursor: 'pointer',
              padding: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              alignSelf: 'flex-start',
            }}
          >
            <X size={13} aria-hidden="true" />
          </button>
        </div>
      )}

      {/* ── Floating Launcher Button ── */}
      <div className="serpely-chat-launcher-wrap">
        {!open && teaserVisible && (
          <span
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: -3,
              right: -3,
              zIndex: 2,
              width: 20,
              height: 20,
              borderRadius: '50%',
              background: '#EF4444',
              color: '#fff',
              fontSize: 11,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              border: '2px solid var(--bg)',
              boxShadow: '0 2px 6px rgba(239, 68, 68, 0.45)',
              pointerEvents: 'none',
            }}
          >
            1
          </span>
        )}
        <button
          type="button"
          className="serpely-chat-launcher-btn"
          onClick={() => setOpen(!open)}
          onMouseEnter={() => setLauncherHover(true)}
          onMouseLeave={() => setLauncherHover(false)}
          aria-label={open ? 'Close chat' : 'Open Serpely AI chat'}
          aria-expanded={open}
          style={{
            borderRadius: '50%',
            background: open
              ? 'var(--bg-subtle)'
              : 'linear-gradient(135deg, #06291e 0%, #053e2b 100%)',
            color: open ? 'var(--text)' : '#fff',
            border: open
              ? '1px solid hsl(var(--border))'
              : launcherHover
                ? '2.5px solid #00E08F'
                : '2px solid rgba(0, 224, 143, 0.55)',
            cursor: 'pointer',
            boxShadow: open
              ? '0 8px 24px rgba(0, 0, 0, 0.14)'
              : launcherHover
                ? '0 0 0 7px rgba(0, 194, 122, 0.24), 0 12px 30px rgba(0, 168, 104, 0.48)'
                : '0 6px 22px rgba(0, 168, 104, 0.34), 0 2px 8px rgba(0, 0, 0, 0.14)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {open ? (
            <X size={22} strokeWidth={2.2} aria-hidden="true" />
          ) : (
            <InfinityVisorSvg size={44} expression={launcherHover ? 'helpful' : 'default'} />
          )}
        </button>
      </div>

      {/* ── Expanded Widget Window ── */}
      {rendered && (
        <div
          role="dialog"
          aria-label="Serpely AI Assistant"
          className={`serpely-chat-dialog${closing ? ' is-closing' : ''}`}
          style={{
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 22,
            overflow: 'hidden',
            boxShadow: '0 24px 64px rgba(0, 0, 0, 0.22), 0 8px 24px rgba(0, 168, 104, 0.12)',
            border: '1px solid hsl(var(--border))',
            background: 'var(--bg)',
            color: 'var(--text)',
            fontFamily: "'Satoshi', system-ui, sans-serif",
          }}
        >
          {/* ── VIEW 0: WELCOME / ONBOARDING ── */}
          {view === 'welcome' ? (
            <div
              style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                padding: '16px 22px 22px',
                background: 'var(--bg)',
                position: 'relative',
              }}
            >
              <style>{`
                .serpely-mascot-float {
                  animation: serpely-float 3.4s ease-in-out infinite;
                }
                @keyframes serpely-float {
                  0%, 100% { transform: translateY(0px); }
                  50% { transform: translateY(-7px); }
                }
                @media (prefers-reduced-motion: reduce) {
                  .serpely-mascot-float { animation: none !important; }
                }
              `}</style>

              {/* Minimal top-right controls */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Minimize chat"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-soft)',
                    cursor: 'pointer',
                    padding: 6,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Minus size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-soft)',
                    cursor: 'pointer',
                    padding: 6,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>

              {/* Headline */}
              <div style={{ textAlign: 'center', marginTop: 4 }}>
                <h2
                  style={{
                    margin: 0,
                    fontSize: 27,
                    fontWeight: 700,
                    lineHeight: 1.18,
                    letterSpacing: '-0.025em',
                    color: 'var(--text)',
                  }}
                >
                  Your{' '}
                  <span style={{ color: COLORS.accentText }}>
                    Smart SEO
                  </span>
                  <br />
                  Assistant for
                  <br />
                  Any Task
                </h2>
              </div>

              {/* Mascot Showcase + "Hello!" Bubble */}
              <div
                style={{
                  position: 'relative',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  margin: '10px 0',
                }}
              >
                {/* Soft emerald glow behind mascot */}
                <div
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    width: 170,
                    height: 170,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(0, 194, 122, 0.24) 0%, rgba(0, 194, 122, 0.04) 60%, transparent 75%)',
                    filter: 'blur(8px)',
                    pointerEvents: 'none',
                  }}
                />
                {/* "Hello!" speech pill */}
                <div
                  style={{
                    alignSelf: 'flex-start',
                    marginLeft: 28,
                    marginBottom: -14,
                    zIndex: 2,
                    background: 'var(--card-bg)',
                    color: 'var(--text)',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '14px 14px 4px 14px',
                    padding: '6px 14px',
                    fontSize: 13.5,
                    fontWeight: 600,
                    boxShadow: '0 8px 20px rgba(0, 0, 0, 0.08)',
                  }}
                >
                  Hello!
                </div>
                <img
                  src="/serpely-bot-mascot.png"
                  alt="Serpely AI Assistant"
                  className="serpely-mascot-float"
                  style={{
                    width: 186,
                    height: 168,
                    objectFit: 'contain',
                    position: 'relative',
                    zIndex: 1,
                    filter: 'drop-shadow(0 16px 24px rgba(0, 168, 104, 0.22))',
                    userSelect: 'none',
                  }}
                />
              </div>

              {/* Subtext & Get Started CTA */}
              <div style={{ textAlign: 'center' }}>
                <p
                  style={{
                    margin: '0 auto 16px',
                    maxWidth: 260,
                    fontSize: 13,
                    lineHeight: 1.5,
                    color: 'var(--text-soft)',
                  }}
                >
                  Get instant help with GEO Score, site audits, and AI search visibility.
                </p>
                <button
                  type="button"
                  onClick={completeOnboarding}
                  style={{
                    width: '100%',
                    padding: '13px 20px',
                    borderRadius: 99,
                    border: '1px solid hsl(var(--border))',
                    background: COLORS.brand,
                    color: COLORS.onBrand,
                    fontSize: 14.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    boxShadow: '0 6px 20px rgba(0, 194, 122, 0.28)',
                    transition: 'background 0.15s, transform 0.15s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = COLORS.brandHover;
                    e.currentTarget.style.transform = 'translateY(-1px)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = COLORS.brand;
                    e.currentTarget.style.transform = 'translateY(0)';
                  }}
                >
                  <span>Get started</span>
                  <ArrowRight size={17} aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* ── Top Bar (Hero Header on Home Hub, Compact on Active Chat) ── */}
              <div
                style={{
                  background: 'linear-gradient(135deg, #042F21 0%, #065F46 58%, #00A868 100%)',
                  color: '#ffffff',
                  padding: view === 'home' ? '14px 16px 0' : '12px 14px',
                  position: 'relative',
                  flexShrink: 0,
                  overflow: 'hidden',
                }}
              >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: view === 'home' ? 12 : 0,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
                {view === 'chat' && (
                  <button
                    type="button"
                    onClick={() => {
                      stopSpeech();
                      setView('home');
                    }}
                    aria-label="Back to Home Hub"
                    title="Back to Home"
                    style={{
                      background: 'rgba(255,255,255,0.14)',
                      border: 'none',
                      color: '#fff',
                      cursor: 'pointer',
                      width: 30,
                      height: 30,
                      borderRadius: 9,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ArrowLeft size={16} aria-hidden="true" />
                  </button>
                )}
                <BotAvatar size={34} expression={headerExpression} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: 15, letterSpacing: '-0.015em', lineHeight: 1.2 }}>
                    Serpely AI
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: 'rgba(255,255,255,0.88)' }}>
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: '50%',
                        background: '#34D399',
                        boxShadow: '0 0 6px #34D399',
                      }}
                    />
                    {busy ? (headerExpression === 'thinking' ? 'Thinking...' : 'Typing...') : 'Online'}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <button
                  type="button"
                  onClick={toggleSound}
                  aria-label={soundEnabled ? 'Mute notification sound' : 'Unmute notification sound'}
                  title={soundEnabled ? 'Sound On' : 'Sound Muted'}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.85)',
                    cursor: 'pointer',
                    padding: 6,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {soundEnabled ? <Volume2 size={15} aria-hidden="true" /> : <VolumeX size={15} aria-hidden="true" />}
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Minimize chat"
                  title="Minimize"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.85)',
                    cursor: 'pointer',
                    padding: 6,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Minus size={17} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close chat"
                  title="Close"
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'rgba(255,255,255,0.85)',
                    cursor: 'pointer',
                    padding: 6,
                    borderRadius: 8,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={17} aria-hidden="true" />
                </button>
              </div>
            </div>

            {view === 'home' && (
              <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 8 }}>
                <div style={{ paddingBottom: 14, maxWidth: '64%' }}>
                  <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-0.02em', lineHeight: 1.2, marginBottom: 4 }}>
                    Hi! I&apos;m Serpely AI
                  </div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.88)', lineHeight: 1.45 }}>
                    Ask me about SEO, GEO Score, site audits, or Serpely plans.
                  </div>
                </div>
                <img
                  src="/serpely-bot-mascot.png"
                  alt=""
                  aria-hidden="true"
                  style={{
                    width: 100,
                    height: 84,
                    objectFit: 'contain',
                    objectPosition: 'bottom right',
                    marginBottom: -4,
                    marginRight: -6,
                    filter: 'drop-shadow(0 6px 14px rgba(0, 0, 0, 0.28))',
                    pointerEvents: 'none',
                    userSelect: 'none',
                  }}
                />
              </div>
            )}
          </div>

          {/* ── VIEW 1: HOME HUB ── */}
          {view === 'home' ? (
            <>
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '14px 14px 10px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {/* Free Site Audit Spotlight Card */}
                <div
                  style={{
                    borderRadius: 16,
                    padding: '12px 14px',
                    background: 'linear-gradient(135deg, rgba(0, 194, 122, 0.14) 0%, rgba(4, 47, 33, 0.08) 100%)',
                    border: '1px solid rgba(0, 194, 122, 0.3)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <BotAvatar size={38} expression="default" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)', lineHeight: 1.25 }}>
                        Free Site Audit
                      </div>
                      <div style={{ fontSize: 11.5, color: 'var(--text-soft)', lineHeight: 1.35 }}>
                        Check GEO &amp; AI citation readiness
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigateTo('/audit')}
                    style={{
                      padding: '7px 11px',
                      borderRadius: 99,
                      border: 'none',
                      background: COLORS.brand,
                      color: COLORS.onBrand,
                      fontSize: 11.5,
                      fontWeight: 700,
                      cursor: 'pointer',
                      flexShrink: 0,
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                    }}
                  >
                    Run Audit
                    <ArrowUpRight size={13} aria-hidden="true" />
                  </button>
                </div>

                {/* Quick-Tool Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  {[
                    {
                      label: 'Site Audit',
                      sub: 'Technical + GEO',
                      Icon: Search,
                      onClick: () => navigateTo('/audit'),
                    },
                    {
                      label: 'Sitemap Check',
                      sub: 'XML & robots.txt',
                      Icon: MapIcon,
                      onClick: () => navigateTo('/sitemap-checker'),
                    },
                    {
                      label: 'GEO Score',
                      sub: 'Ask Serpely AI',
                      Icon: Sparkles,
                      onClick: () => {
                        setView('chat');
                        sendMessage('What is GEO Score and how does it work?');
                      },
                    },
                    {
                      label: 'Pricing Plans',
                      sub: 'Compare tiers',
                      Icon: Tag,
                      onClick: () => {
                        setView('chat');
                        sendMessage('What are your pricing plans?');
                      },
                    },
                  ].map(({ label, sub, Icon, onClick }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={onClick}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 9,
                        padding: '10px 11px',
                        borderRadius: 13,
                        border: '1px solid hsl(var(--border))',
                        background: 'var(--card-bg)',
                        color: 'var(--text)',
                        cursor: 'pointer',
                        textAlign: 'left',
                        transition: 'border-color 0.15s, background 0.15s',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.borderColor = COLORS.brand;
                        e.currentTarget.style.background = 'rgba(0, 194, 122, 0.06)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.borderColor = 'hsl(var(--border))';
                        e.currentTarget.style.background = 'var(--card-bg)';
                      }}
                    >
                      <div
                        style={{
                          width: 30,
                          height: 30,
                          borderRadius: 9,
                          background: 'rgba(0, 194, 122, 0.14)',
                          color: COLORS.accentText,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <Icon size={15} aria-hidden="true" />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 12.5, fontWeight: 700, lineHeight: 1.2 }}>{label}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-soft)', lineHeight: 1.3 }}>{sub}</div>
                      </div>
                    </button>
                  ))}
                </div>

                {/* History / Recent Chats */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--text)' }}>Recent Chat</span>
                  </div>

                  {/* Category Filter Pills */}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 10 }}>
                    {(['All', 'GEO & SEO', 'Audits', 'Pricing'] as const).map((cat) => {
                      const active = historyFilter === cat;
                      return (
                        <button
                          key={cat}
                          type="button"
                          onClick={() => setHistoryFilter(cat)}
                          style={{
                            padding: '4px 10px',
                            borderRadius: 99,
                            border: active ? 'none' : '1px solid hsl(var(--border))',
                            background: active ? COLORS.brand : 'var(--card-bg)',
                            color: active ? COLORS.onBrand : 'var(--text-soft)',
                            fontSize: 11.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          {cat}
                        </button>
                      );
                    })}
                  </div>

                  {filteredSessions.length === 0 ? (
                    <div
                      style={{
                        padding: '12px 14px',
                        borderRadius: 12,
                        border: '1px solid hsl(var(--border))',
                        background: 'var(--card-bg)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        fontSize: 12,
                        color: 'var(--text-soft)',
                      }}
                    >
                      <span>No past chat yet.</span>
                      <button
                        type="button"
                        onClick={() => setView('chat')}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: COLORS.accentText,
                          fontSize: 12,
                          fontWeight: 700,
                          cursor: 'pointer',
                          padding: 0,
                        }}
                      >
                        Start a conversation →
                      </button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {filteredSessions.slice(0, 5).map((s: ChatSession) => (
                        <div
                          key={s.id}
                          onClick={() => openSession(s.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') openSession(s.id);
                          }}
                          style={{
                            padding: '9px 11px',
                            borderRadius: 12,
                            border: '1px solid hsl(var(--border))',
                            background: 'var(--card-bg)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 8,
                          }}
                        >
                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div
                              style={{
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: 'var(--text)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {s.title}
                            </div>
                            <div
                              style={{
                                fontSize: 11.5,
                                color: 'var(--text-soft)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                marginTop: 1,
                              }}
                            >
                              {s.preview || `${s.messages.length} messages`}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              deleteSession(s.id);
                            }}
                            aria-label="Delete chat"
                            style={{
                              background: 'none',
                              border: 'none',
                              color: 'var(--text-soft)',
                              cursor: 'pointer',
                              padding: 4,
                              flexShrink: 0,
                            }}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Quick-Ask Bar on Home Hub */}
              <div style={{ padding: '6px 14px 10px', background: 'var(--bg)', flexShrink: 0 }}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const text = draft.trim();
                    if (!text) return;
                    setView('chat');
                    sendMessage(text);
                    setDraft('');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    border: '1px solid hsl(var(--border))',
                    borderRadius: 13,
                    padding: '4px 4px 4px 12px',
                    background: 'var(--card-bg)',
                  }}
                >
                  <input
                    type="text"
                    aria-label="Ask Serpely AI"
                    placeholder={listening ? 'Listening... speak now' : 'Type or speak a question...'}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    style={{
                      flex: 1,
                      border: 'none',
                      outline: 'none',
                      background: 'transparent',
                      color: 'var(--text)',
                      fontSize: 13,
                      fontFamily: "'Satoshi', system-ui, sans-serif",
                    }}
                  />
                  {SpeechRec && (
                    <button
                      type="button"
                      onClick={() => toggleVoiceInput(true)}
                      aria-label={listening ? 'Stop voice input' : 'Start voice chat'}
                      title={listening ? 'Stop listening' : 'Voice chat'}
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: 9,
                        border: 'none',
                        background: listening ? '#ef4444' : 'rgba(0, 194, 122, 0.14)',
                        color: listening ? '#fff' : COLORS.accentText,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        flexShrink: 0,
                      }}
                    >
                      {listening ? <Square size={12} fill="currentColor" aria-hidden="true" /> : <Mic size={15} aria-hidden="true" />}
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={!draft.trim()}
                    aria-label="Send message"
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 9,
                      border: 'none',
                      background: COLORS.brand,
                      color: COLORS.onBrand,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: draft.trim() ? 'pointer' : 'default',
                      opacity: draft.trim() ? 1 : 0.45,
                      flexShrink: 0,
                    }}
                  >
                    <Send size={14} aria-hidden="true" />
                  </button>
                </form>
              </div>

              {/* Bottom Dock Bar */}
              <div
                style={{
                  borderTop: '1px solid hsl(var(--border))',
                  background: 'var(--card-bg)',
                  padding: '8px 14px 10px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-around',
                  position: 'relative',
                  overflow: 'visible',
                  flexShrink: 0,
                }}
              >
                <button
                  type="button"
                  onClick={() => setView('home')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: COLORS.accentText,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    fontSize: 10.5,
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  <HomeIcon size={17} aria-hidden="true" />
                  Home
                </button>

                <button
                  type="button"
                  onClick={() => setView('chat')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-soft)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    fontSize: 10.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <MessageSquare size={17} aria-hidden="true" />
                  Chat
                </button>

                {/* Center Glowing Infinity-Visor Open Chat */}
                <button
                  type="button"
                  onClick={() => setView('chat')}
                  aria-label="Open AI chat"
                  title="Open AI chat"
                  style={{
                    width: 46,
                    height: 46,
                    marginTop: -18,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, #06291e 0%, #053e2b 100%)',
                    border: '2px solid #00E08F',
                    boxShadow: '0 6px 18px rgba(0, 194, 122, 0.42)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'pointer',
                  }}
                >
                  <InfinityVisorSvg size={32} expression="default" />
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('/audit')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-soft)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    fontSize: 10.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Search size={17} aria-hidden="true" />
                  Audit
                </button>

                <button
                  type="button"
                  onClick={() => navigateTo('/contact')}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: 'var(--text-soft)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 2,
                    fontSize: 10.5,
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <Headphones size={17} aria-hidden="true" />
                  Support
                </button>
              </div>
            </>
          ) : (
            /* ── VIEW 2: ACTIVE CHAT ── */
            <>
              <div
                ref={scrollRef}
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  padding: '16px 14px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 14,
                }}
              >
                {/* Welcome Bubble */}
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
                  <BotAvatar size={30} expression="default" />
                  <div>
                    <div
                      style={{
                        background: 'var(--bg-subtle)',
                        color: 'var(--text)',
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '14px 14px 14px 4px',
                        padding: '10px 14px',
                        fontSize: 13.5,
                        lineHeight: 1.5,
                        maxWidth: 265,
                      }}
                    >
                      Hi there! I&apos;m Serpely AI. How can I help you today?
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-soft)', marginTop: 4, paddingLeft: 2 }}>
                      {welcomeTime} · Serpely AI
                    </div>
                  </div>
                </div>

                {messages.length === 0 && !pendingMessage && (
                  <QuickReplyPills
                    onSend={sendMessage}
                    onTalkToHuman={() => navigateTo('/contact')}
                  />
                )}

                {pendingMessage && (
                  <div
                    style={{
                      borderRadius: 16,
                      padding: 14,
                      background: 'var(--card-bg)',
                      border: '1px solid rgba(0, 194, 122, 0.35)',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.08)',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                      <div
                        style={{
                          width: 28,
                          height: 28,
                          borderRadius: 8,
                          background: 'rgba(0, 194, 122, 0.14)',
                          color: COLORS.accentText,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <Mail size={15} aria-hidden="true" />
                      </div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: 'var(--text)' }}>
                        Enter your email to start chatting
                      </div>
                    </div>
                    <p style={{ margin: '0 0 10px', fontSize: 12, color: 'var(--text-soft)', lineHeight: 1.45 }}>
                      We&apos;ll send your message right away and use this only if you need follow-up help.
                    </p>
                    <form
                      onSubmit={async (e) => {
                        e.preventDefault();
                        const err = await submitVisitorEmail(emailInput);
                        if (err) {
                          setEmailError(err);
                        } else {
                          setEmailError(null);
                          setEmailInput('');
                        }
                      }}
                      style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                      <input
                        type="email"
                        required
                        autoFocus
                        aria-label="Your email address"
                        placeholder="you@company.com"
                        value={emailInput}
                        onChange={(e) => {
                          setEmailInput(e.target.value);
                          if (emailError) setEmailError(null);
                        }}
                        style={{
                          width: '100%',
                          padding: '9px 12px',
                          borderRadius: 10,
                          border: `1px solid ${emailError ? '#ef4444' : 'hsl(var(--border))'}`,
                          background: 'var(--input-bg)',
                          color: 'var(--text)',
                          fontSize: 13,
                          outline: 'none',
                        }}
                      />
                      {emailError && (
                        <div style={{ fontSize: 11.5, color: '#ef4444', fontWeight: 500 }}>{emailError}</div>
                      )}
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button
                          type="submit"
                          style={{
                            flex: 1,
                            padding: '9px 14px',
                            borderRadius: 10,
                            border: 'none',
                            background: COLORS.brand,
                            color: COLORS.onBrand,
                            fontSize: 13,
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 6,
                          }}
                        >
                          <span>Continue</span>
                          <ArrowRight size={14} aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setEmailError(null);
                            cancelPendingMessage();
                          }}
                          style={{
                            padding: '9px 12px',
                            borderRadius: 10,
                            border: '1px solid hsl(var(--border))',
                            background: 'transparent',
                            color: 'var(--text-soft)',
                            fontSize: 12.5,
                            fontWeight: 600,
                            cursor: 'pointer',
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}

                {messages.map((msg, idx) => {
                  const prevUserText =
                    msg.role === 'assistant' && idx > 0 && messages[idx - 1]?.role === 'user'
                      ? messages[idx - 1].content
                      : '';
                  return (
                    <MessageBubble
                      key={msg.id}
                      message={msg}
                      busy={busy}
                      prevUserText={prevUserText}
                      onNavigate={navigateTo}
                    />
                  );
                })}
              </div>

              {/* Composer + Footer */}
              <div
                style={{
                  padding: '10px 12px 8px',
                  borderTop: '1px solid hsl(var(--border))',
                  background: 'var(--card-bg)',
                  flexShrink: 0,
                }}
              >
                {(listening || isSpeaking) && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 8,
                      padding: '6px 10px',
                      borderRadius: 10,
                      background: listening ? 'rgba(239, 68, 68, 0.1)' : 'rgba(0, 194, 122, 0.12)',
                      border: `1px solid ${listening ? 'rgba(239, 68, 68, 0.35)' : 'rgba(0, 194, 122, 0.35)'}`,
                      fontSize: 12,
                      fontWeight: 600,
                      color: listening ? '#ef4444' : COLORS.accentText,
                    }}
                  >
                    <span>{listening ? 'Listening... speak your question' : 'Speaking reply aloud...'}</span>
                    <button
                      type="button"
                      onClick={() => (listening ? stopListening() : stopSpeech())}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: 'inherit',
                        fontWeight: 700,
                        fontSize: 11.5,
                        cursor: 'pointer',
                        padding: 0,
                      }}
                    >
                      Stop
                    </button>
                  </div>
                )}

                <form
                  onSubmit={handleSubmit}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    border: `1px solid ${listening ? '#ef4444' : 'hsl(var(--border))'}`,
                    borderRadius: 14,
                    padding: '5px 5px 5px 12px',
                    background: 'var(--input-bg)',
                  }}
                >
                  <textarea
                    ref={inputRef}
                    aria-label="Type your message"
                    placeholder={listening ? 'Listening...' : 'Type or use mic...'}
                    rows={1}
                    value={draft}
                    onChange={(e) => setDraft(e.target.value)}
                    onKeyDown={handleKeyDown}
                    style={{
                      flex: 1,
                      resize: 'none',
                      border: 'none',
                      outline: 'none',
                      padding: '6px 0',
                      fontSize: 13.5,
                      fontFamily: "'Satoshi', system-ui, sans-serif",
                      background: 'transparent',
                      color: 'var(--text)',
                      lineHeight: 1.45,
                      maxHeight: 92,
                    }}
                  />
                  {!busy && SpeechRec && (
                    <button
                      type="button"
                      onClick={() => toggleVoiceInput(false)}
                      aria-label={listening ? 'Stop voice input' : 'Start voice chat'}
                      title={listening ? 'Stop listening' : 'Voice chat'}
                      style={{
                        width: 34,
                        height: 36,
                        borderRadius: 10,
                        border: 'none',
                        background: listening ? '#ef4444' : 'rgba(0, 194, 122, 0.12)',
                        color: listening ? '#fff' : COLORS.accentText,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {listening ? <Square size={13} fill="currentColor" aria-hidden="true" /> : <Mic size={15} aria-hidden="true" />}
                    </button>
                  )}
                  {busy ? (
                    <button
                      type="button"
                      onClick={stopGenerating}
                      aria-label="Stop generating"
                      title="Stop generating"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: 'var(--bg-subtle)',
                        border: '1px solid hsl(var(--border))',
                        color: 'var(--text-soft)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <Square size={14} fill="currentColor" aria-hidden="true" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      disabled={!draft.trim() || busy}
                      aria-label="Send message"
                      title="Send"
                      style={{
                        width: 36,
                        height: 36,
                        borderRadius: 10,
                        background: COLORS.brand,
                        color: COLORS.onBrand,
                        border: 'none',
                        cursor: draft.trim() ? 'pointer' : 'default',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        opacity: draft.trim() ? 1 : 0.45,
                        transition: 'background 0.15s, opacity 0.15s',
                      }}
                      onMouseEnter={(e) => {
                        if (draft.trim()) e.currentTarget.style.background = COLORS.brandHover;
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = COLORS.brand;
                      }}
                    >
                      <Send size={15} aria-hidden="true" />
                    </button>
                  )}
                </form>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 5,
                    marginTop: 6,
                    fontSize: 11,
                    color: 'var(--text-soft)',
                  }}
                >
                  <span>Powered by</span>
                  <SerpelyLinkIcon size={14} />
                  <strong style={{ color: 'var(--text)', fontWeight: 700 }}>Serpely AI</strong>
                </div>
              </div>
            </>
          )}
            </>
          )}
        </div>
      )}
    </>
  );
}

function QuickReplyPills({
  onSend,
  onTalkToHuman,
}: {
  onSend: (q: string) => void;
  onTalkToHuman: () => void;
}) {
  const pills = [
    { label: 'How does Serpely work?', onClick: () => onSend('How does Serpely work?') },
    { label: 'SEO strategy tips', onClick: () => onSend('Give me some quick SEO strategy tips.') },
    { label: 'GEO & AI search', onClick: () => onSend('What is GEO and AI search visibility?') },
    { label: 'Pricing', onClick: () => onSend('What are your pricing plans?') },
    { label: 'Talk to a human', onClick: onTalkToHuman },
  ];

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7, paddingLeft: 39 }}>
      {pills.map(({ label, onClick }) => (
        <button
          key={label}
          type="button"
          onClick={onClick}
          style={{
            padding: '7px 12px',
            borderRadius: 11,
            border: '1px solid hsl(var(--border))',
            background: 'var(--card-bg)',
            color: 'var(--text)',
            fontSize: 12.5,
            fontWeight: 500,
            cursor: 'pointer',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.04)',
            transition: 'border-color 0.15s, background 0.15s',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.borderColor = COLORS.brand;
            e.currentTarget.style.background = 'rgba(0, 194, 122, 0.07)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.borderColor = 'hsl(var(--border))';
            e.currentTarget.style.background = 'var(--card-bg)';
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function extractTargetDomain(text: string): string | null {
  if (!text) return null;
  const match = text.match(/(?:https?:\/\/)?(?:www\.)?([a-z0-9-]+(?:\.[a-z0-9-]+)+)(?:\/[^\s)]*)?/i);
  if (!match) return null;
  const host = match[1].toLowerCase();
  if (host === 'serpely.com' || host.endsWith('.serpely.com') || host === 'robots.txt') return null;
  if (/\.(png|jpg|jpeg|webp|svg|pdf|json|xml|txt)$/i.test(host)) return null;
  return match[0].replace(/[.,!?;:'")]+$/, '');
}

function getActionShortcuts(userText: string) {
  const targetUrl = extractTargetDomain(userText);
  const lower = userText.toLowerCase();

  const wantsSitemap = /\b(sitemap|xml)\b/.test(lower);
  const wantsAudit =
    /\b(audit|scan|check|test|analyze)\s+(?:my|our|a|the|this)?\s*(?:site|website|page|url|domain)\b/.test(lower) ||
    /\b(want to|how to|can i|run a?)\s+(?:site\s+)?audit\b/.test(lower) ||
    /\b(audit|scan)\b/.test(lower);

  const encoded = targetUrl ? `?url=${encodeURIComponent(targetUrl)}` : '';
  const shortHost = targetUrl ? targetUrl.replace(/^https?:\/\/(www\.)?/i, '').split('/')[0] : '';

  const shortcuts: { label: string; to: string; kind: 'audit' | 'sitemap' }[] = [];

  if (targetUrl) {
    if (wantsSitemap && !wantsAudit) {
      shortcuts.push({ label: `Check ${shortHost} Sitemap`, to: `/sitemap-checker${encoded}`, kind: 'sitemap' });
    } else if (wantsAudit && !wantsSitemap) {
      shortcuts.push({ label: `Audit ${shortHost}`, to: `/audit${encoded}`, kind: 'audit' });
    } else {
      shortcuts.push({ label: `Audit ${shortHost}`, to: `/audit${encoded}`, kind: 'audit' });
      shortcuts.push({ label: `Check ${shortHost} Sitemap`, to: `/sitemap-checker${encoded}`, kind: 'sitemap' });
    }
    return shortcuts;
  }

  if (wantsAudit) {
    shortcuts.push({ label: 'Free Site Audit', to: '/audit', kind: 'audit' });
  }
  if (wantsSitemap) {
    shortcuts.push({ label: 'Sitemap Checker', to: '/sitemap-checker', kind: 'sitemap' });
  }
  return shortcuts;
}

function MessageBubble({
  message: msg,
  busy,
  prevUserText,
  onNavigate,
}: {
  message: WidgetMessage;
  busy: boolean;
  prevUserText: string;
  onNavigate: (path: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const isUser = msg.role === 'user';
  const isAssistant = msg.role === 'assistant';
  const isStreaming = isAssistant && busy && !msg.content;
  const hasContent = Boolean(msg.content && msg.content.length > 0);
  const showTyping = isStreaming && !hasContent;
  const isFinishedAssistant = isAssistant && !busy && hasContent && !msg.error;
  const shortcuts = isFinishedAssistant ? getActionShortcuts(prevUserText) : [];

  function handleCopy() {
    navigator.clipboard?.writeText(msg.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    });
  }

  if (isUser) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end' }}>
        <div
          style={{
            maxWidth: '82%',
            padding: '10px 14px',
            borderRadius: '14px 14px 4px 14px',
            background: COLORS.brand,
            color: COLORS.onBrand,
            fontSize: 13.5,
            fontWeight: 500,
            lineHeight: 1.55,
            wordBreak: 'break-word',
            boxShadow: '0 2px 8px rgba(0, 168, 104, 0.18)',
          }}
        >
          <span style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</span>
        </div>
        {msg.timestamp && (
          <div style={{ fontSize: 11, color: 'var(--text-soft)', marginTop: 3, paddingRight: 2 }}>
            {formatTime(msg.timestamp)}
          </div>
        )}
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9 }}>
      <BotAvatar size={30} expression={showTyping ? 'thinking' : 'default'} />
      <div style={{ maxWidth: '82%' }}>
        <div
          style={{
            padding: '10px 14px',
            borderRadius: '14px 14px 14px 4px',
            background: 'var(--bg-subtle)',
            color: msg.error ? '#ef4444' : 'var(--text)',
            border: '1px solid hsl(var(--border))',
            fontSize: 13.5,
            lineHeight: 1.6,
            wordBreak: 'break-word',
            boxShadow: '0 1px 4px rgba(0, 0, 0, 0.04)',
          }}
        >
          {showTyping ? (
            <TypingIndicator />
          ) : (
            <Markdown
              remarkPlugins={[remarkGfm]}
              components={{
                a: ({ href, children }) => {
                  const isInternal = href && href.startsWith('/');
                  if (isInternal) {
                    return (
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(href);
                        }}
                        style={{ color: COLORS.accentText, fontWeight: 600, textDecoration: 'underline' }}
                      >
                        {children}
                      </a>
                    );
                  }
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{ color: COLORS.accentText, fontWeight: 600, textDecoration: 'underline' }}
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {msg.content || ''}
            </Markdown>
          )}
        </div>

        {isFinishedAssistant && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: shortcuts.length > 0 ? 7 : 0 }}>
            {shortcuts.map((s) => (
              <button
                key={s.to}
                type="button"
                onClick={() => onNavigate(s.to)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '6px 10px',
                  borderRadius: 9,
                  border: '1px solid rgba(0, 194, 122, 0.35)',
                  background: 'rgba(0, 194, 122, 0.09)',
                  color: COLORS.accentText,
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                {s.kind === 'audit' ? <Search size={12} aria-hidden="true" /> : <MapIcon size={12} aria-hidden="true" />}
                <span>{s.label}</span>
                <ArrowUpRight size={12} aria-hidden="true" />
              </button>
            ))}
          </div>
        )}

        {!showTyping && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 4, paddingLeft: 2 }}>
            {msg.timestamp && (
              <span style={{ fontSize: 11, color: 'var(--text-soft)' }}>
                {formatTime(msg.timestamp)} · Serpely AI
              </span>
            )}
            {isFinishedAssistant && (
              <button
                type="button"
                onClick={handleCopy}
                aria-label="Copy response"
                style={{
                  background: 'none',
                  border: 'none',
                  color: copied ? COLORS.accentText : 'var(--text-soft)',
                  fontSize: 11,
                  fontWeight: 600,
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: 0,
                }}
              >
                {copied ? <Check size={11} aria-hidden="true" /> : <Copy size={11} aria-hidden="true" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div style={{ display: 'flex', gap: 4, padding: '2px 0' }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            background: 'var(--text-ghost)',
            animation: `chat-dot-bounce 1.4s ${i * 0.16}s ease-in-out infinite`,
          }}
        />
      ))}
      <style>{`
        @keyframes chat-dot-bounce {
          0%, 80%, 100% { transform: scale(0.7); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes chat-dot-bounce { 0%, 100% { transform: none; opacity: 0.8; } }
        }
      `}</style>
    </div>
  );
}
